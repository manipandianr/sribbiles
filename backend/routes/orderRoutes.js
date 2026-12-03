const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const WebsiteSettings = require('../models/WebsiteSettings');
const { protect, optionalAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

async function computeOrderTotals(rawItems, couponCode, paymentMethod) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    const err = new Error('Your cart is empty.');
    err.statusCode = 400;
    throw err;
  }

  const settings = await WebsiteSettings.findOne({ key: 'global' });
  const shippingCfg = settings?.shipping || {
    shippingCharge: 79,
    freeShippingThreshold: 1499,
    estimatedDelivery: '5–7 business days',
    isShippingAvailable: true,
  };
  const paymentCfg = settings?.payment || {
    razorpayEnabled: true,
    codEnabled: true,
    codCharge: 0,
  };

  if (!shippingCfg.isShippingAvailable) {
    const err = new Error('Shipping is currently paused. Please check back soon.');
    err.statusCode = 400;
    throw err;
  }

  if (paymentMethod === 'COD' && !paymentCfg.codEnabled) {
    const err = new Error('Cash on Delivery is currently disabled.');
    err.statusCode = 400;
    throw err;
  }

  const verifiedItems = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const pid = item.productId || item.product?._id || item.product;
    const product = await Product.findById(pid);
    if (!product || product.status !== 'Active') {
      const err = new Error('One or more items in your cart are no longer available.');
      err.statusCode = 400;
      throw err;
    }
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    if (product.stock < qty) {
      const err = new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}`);
      err.statusCode = 400;
      throw err;
    }

    let unitPrice = product.price;
    const vLabel = item.variantLabel || '';
    if (vLabel && Array.isArray(product.variants) && product.variants.length > 0) {
      const matched = product.variants.find((v) => v.label === vLabel);
      if (matched && matched.priceAdjustment) {
        unitPrice = Math.max(0, product.price + matched.priceAdjustment);
      }
    }

    subtotal += unitPrice * qty;
    verifiedItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      sku: product.sku,
      variantLabel: vLabel,
      price: unitPrice,
      quantity: qty,
    });
  }

  let shippingCharge =
    subtotal >= (shippingCfg.freeShippingThreshold ?? 1499) ? 0 : shippingCfg.shippingCharge ?? 79;
  if (paymentMethod === 'COD' && paymentCfg.codCharge > 0) {
    shippingCharge += paymentCfg.codCharge;
  }

  let discountAmount = 0;
  let appliedCoupon = null;
  if (couponCode && couponCode.trim()) {
    const coupon = await Coupon.findOne({
      code: couponCode.trim().toUpperCase(),
      isActive: true,
    });
    if (
      coupon &&
      (!coupon.expiresAt || new Date(coupon.expiresAt) >= new Date()) &&
      (coupon.usageLimit === 0 || coupon.usedCount < coupon.usageLimit) &&
      subtotal >= coupon.minOrderAmount
    ) {
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscountAmount > 0) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
        }
      } else {
        discountAmount = Math.min(subtotal, coupon.discountValue);
      }
      appliedCoupon = coupon;
    }
  }

  const totalAmount = Math.max(0, subtotal + shippingCharge - discountAmount);

  return {
    verifiedItems,
    subtotal,
    shippingCharge,
    discountAmount,
    appliedCoupon,
    totalAmount,
    estimatedDelivery: shippingCfg.estimatedDelivery || '5–7 business days',
  };
}

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SCR-${datePart}-${rand}`;
}

async function finalizeStockAndCart(verifiedItems, appliedCoupon, userId) {
  for (const item of verifiedItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity },
    });
  }
  if (appliedCoupon) {
    await Coupon.findByIdAndUpdate(appliedCoupon._id, { $inc: { usedCount: 1 } });
  }
  if (userId) {
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });
  }
}

// POST /api/orders/razorpay/create
router.post('/razorpay/create', optionalAuth, async (req, res, next) => {
  try {
    const { items, couponCode, shippingAddress, orderNotes } = req.body;
    const summary = await computeOrderTotals(items, couponCode, 'Razorpay');

    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        message:
          'Razorpay keys are not configured on the server yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env or choose Cash on Delivery.',
      });
    }

    const rzpOrder = await rzp.orders.create({
      amount: Math.round(summary.totalAmount * 100),
      currency: 'INR',
      receipt: generateOrderNumber(),
    });

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user?._id || null,
      shippingAddress,
      orderNotes: orderNotes || '',
      items: summary.verifiedItems,
      subtotal: summary.subtotal,
      shippingCharge: summary.shippingCharge,
      discountAmount: summary.discountAmount,
      couponCode: summary.appliedCoupon?.code || '',
      totalAmount: summary.totalAmount,
      paymentMethod: 'Razorpay',
      paymentStatus: 'Pending',
      razorpayOrderId: rzpOrder.id,
      orderStatus: 'Pending',
      statusHistory: [{ status: 'Pending', note: 'Awaiting Razorpay payment confirmation' }],
      estimatedDelivery: summary.estimatedDelivery,
    });

    res.status(201).json({
      orderId: order._id,
      orderNumber: order.orderNumber,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/razorpay/verify
router.post('/razorpay/verify', optionalAuth, async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(503).json({ message: 'Razorpay verification secret not configured.' });
    }

    const generated = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (generated !== razorpay_signature) {
      order.paymentStatus = 'Failed';
      order.statusHistory.push({ status: 'Pending', note: 'Razorpay signature verification failed' });
      await order.save();
      return res.status(400).json({ message: 'Payment verification failed.' });
    }

    order.paymentStatus = 'Paid';
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.orderStatus = 'Confirmed';
    order.statusHistory.push({ status: 'Confirmed', note: 'Payment verified via Razorpay' });
    await order.save();

    const coupon = order.couponCode ? await Coupon.findOne({ code: order.couponCode }) : null;
    await finalizeStockAndCart(order.items, coupon, req.user?._id || order.user);

    res.json({ order, message: 'Payment verified and order confirmed!' });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/cod (Cash on Delivery)
router.post('/cod', optionalAuth, async (req, res, next) => {
  try {
    const { items, couponCode, shippingAddress, orderNotes } = req.body;
    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.mobile ||
      !shippingAddress?.email ||
      !shippingAddress?.street ||
      !shippingAddress?.city ||
      !shippingAddress?.district ||
      !shippingAddress?.state ||
      !shippingAddress?.pinCode
    ) {
      return res.status(400).json({ message: 'Please complete all required shipping address fields.' });
    }

    const summary = await computeOrderTotals(items, couponCode, 'COD');

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user?._id || null,
      shippingAddress,
      orderNotes: orderNotes || '',
      items: summary.verifiedItems,
      subtotal: summary.subtotal,
      shippingCharge: summary.shippingCharge,
      discountAmount: summary.discountAmount,
      couponCode: summary.appliedCoupon?.code || '',
      totalAmount: summary.totalAmount,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Confirmed',
      statusHistory: [{ status: 'Confirmed', note: 'Order placed via Cash on Delivery' }],
      estimatedDelivery: summary.estimatedDelivery,
    });

    await finalizeStockAndCart(order.items, summary.appliedCoupon, req.user?._id);

    res.status(201).json({ order, message: 'Order confirmed successfully!' });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my (Customer's orders)
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { 'shippingAddress.email': req.user.email }],
    }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (Admin: all orders with search, date & status filter)
router.get('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const { search, status, startDate, endDate } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.orderStatus = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: regex },
        { 'shippingAddress.fullName': regex },
        { 'shippingAddress.email': regex },
        { 'shippingAddress.mobile': regex },
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:idOrNumber
router.get('/:idOrNumber', optionalAuth, async (req, res, next) => {
  try {
    const param = req.params.idOrNumber;
    const query = param.match(/^[0-9a-fA-F]{24}$/) ? { _id: param } : { orderNumber: param };
    const order = await Order.findOne(query);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    // Allow owner, admin, or direct confirmation lookup right after order creation
    if (req.user && req.user.role !== 'admin') {
      const isOwner =
        (order.user && order.user.toString() === req.user._id.toString()) ||
        order.shippingAddress.email === req.user.email;
      if (!isOwner) {
        return res.status(403).json({ message: 'Not authorized to view this order.' });
      }
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status (Admin)
router.patch('/:id/status', protect, requireAdmin, async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    if (orderStatus && orderStatus !== order.orderStatus) {
      order.orderStatus = orderStatus;
      order.statusHistory.push({
        status: orderStatus,
        note: note || `Order status updated to ${orderStatus}`,
      });
      if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
        order.paymentStatus = 'Paid';
      }
    }
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    res.json({ order, message: 'Order updated successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
