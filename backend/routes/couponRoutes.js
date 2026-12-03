const express = require('express');
const Coupon = require('../models/Coupon');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/coupons/validate (public/customer)
router.post('/validate', async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) return res.status(400).json({ message: 'Please enter a coupon code.' });

    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase(), isActive: true });
    if (!coupon) return res.status(404).json({ message: 'Invalid or inactive coupon code.' });

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ message: 'This coupon has expired.' });
    }
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ message: 'Coupon usage limit reached.' });
    }
    const orderSub = Number(subtotal) || 0;
    if (orderSub < coupon.minOrderAmount) {
      return res.status(400).json({
        message: `Minimum order of ₹${coupon.minOrderAmount} required for this coupon.`,
      });
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = Math.round((orderSub * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount > 0) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    } else {
      discount = Math.min(orderSub, coupon.discountValue);
    }

    res.json({
      valid: true,
      code: coupon.code,
      discount,
      description: coupon.description,
    });
  } catch (err) {
    next(err);
  }
});

// Admin CRUD
router.get('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      code: String(req.body.code || '').trim().toUpperCase(),
    });
    res.status(201).json({ coupon, message: 'Coupon created.' });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.code) data.code = data.code.trim().toUpperCase();
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!coupon) return res.status(404).json({ message: 'Coupon not found.' });
    res.json({ coupon, message: 'Coupon updated.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
