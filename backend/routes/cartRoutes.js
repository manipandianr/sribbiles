const express = require('express');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

async function getPopulatedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: { path: 'category', select: 'name slug' },
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  cart.items = cart.items.filter((item) => item.product && item.product.status === 'Active');
  await cart.save();
  return cart;
}

// GET /api/cart
router.get('/', protect, async (req, res, next) => {
  try {
    const cart = await getPopulatedCart(req.user._id);
    res.json({ items: cart.items });
  } catch (err) {
    next(err);
  }
});

// POST /api/cart (add or increment item)
router.post('/', protect, async (req, res, next) => {
  try {
    const { productId, variantLabel = '', quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product || product.status !== 'Active') {
      return res.status(404).json({ message: 'Product is unavailable.' });
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    const existing = cart.items.find(
      (i) => i.product.toString() === productId && (i.variantLabel || '') === variantLabel
    );
    if (existing) {
      existing.quantity = Math.min(product.stock || 99, existing.quantity + Number(quantity));
    } else {
      cart.items.push({
        product: productId,
        variantLabel,
        quantity: Math.min(product.stock || 99, Math.max(1, Number(quantity))),
      });
    }
    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    res.json({ items: populated.items });
  } catch (err) {
    next(err);
  }
});

// POST /api/cart/merge (merge guest localStorage cart on login)
router.post('/merge', protect, async (req, res, next) => {
  try {
    const guestItems = Array.isArray(req.body.items) ? req.body.items : [];
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    for (const g of guestItems) {
      const pid = g.productId || g.product?._id;
      if (!pid) continue;
      const product = await Product.findById(pid);
      if (!product || product.status !== 'Active' || product.stock <= 0) continue;
      const vLabel = g.variantLabel || '';
      const existing = cart.items.find(
        (i) => i.product.toString() === pid.toString() && (i.variantLabel || '') === vLabel
      );
      if (existing) {
        existing.quantity = Math.min(product.stock, Math.max(existing.quantity, Number(g.quantity) || 1));
      } else {
        cart.items.push({
          product: pid,
          variantLabel: vLabel,
          quantity: Math.min(product.stock, Math.max(1, Number(g.quantity) || 1)),
        });
      }
    }
    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    res.json({ items: populated.items });
  } catch (err) {
    next(err);
  }
});

// PUT /api/cart/item
router.put('/item', protect, async (req, res, next) => {
  try {
    const { productId, variantLabel = '', quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ items: [] });

    const idx = cart.items.findIndex(
      (i) => i.product.toString() === productId && (i.variantLabel || '') === variantLabel
    );
    if (idx === -1) return res.status(404).json({ message: 'Item not in cart.' });

    if (Number(quantity) <= 0) {
      cart.items.splice(idx, 1);
    } else {
      const product = await Product.findById(productId);
      const maxStock = product ? product.stock : 99;
      cart.items[idx].quantity = Math.min(maxStock, Number(quantity));
    }
    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    res.json({ items: populated.items });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/cart/clear
router.delete('/clear', protect, async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ items: [] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
