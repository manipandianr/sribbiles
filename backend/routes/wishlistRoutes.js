const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/wishlist
router.get('/', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' },
    });
    const activeWishlist = (user.wishlist || []).filter((p) => p && p.status === 'Active');
    res.json({ wishlist: activeWishlist });
  } catch (err) {
    next(err);
  }
});

// POST /api/wishlist/toggle
router.post('/toggle', protect, async (req, res, next) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist.pull(productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    const populated = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' },
    });
    res.json({
      wishlist: (populated.wishlist || []).filter((p) => p && p.status === 'Active'),
      added: !exists,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
