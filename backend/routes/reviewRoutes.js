const express = require('express');
const Review = require('../models/Review');
const Product = require('../models/Product');
const { protect, optionalAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

async function recalcProductRating(productId) {
  if (!productId) return;
  const approved = await Review.find({ product: productId, isApproved: true });
  if (approved.length === 0) {
    await Product.findByIdAndUpdate(productId, { ratingAverage: 5, reviewCount: 0 });
    return;
  }
  const sum = approved.reduce((acc, r) => acc + r.rating, 0);
  await Product.findByIdAndUpdate(productId, {
    ratingAverage: Number((sum / approved.length).toFixed(1)),
    reviewCount: approved.length,
  });
}

// GET /api/reviews?product=...&featured=true
router.get('/', async (req, res, next) => {
  try {
    const { product, featured, includeAll } = req.query;
    const filter = {};
    if (includeAll !== 'true') filter.isApproved = true;
    if (product) filter.product = product;
    if (featured === 'true') filter.isFeaturedOnHome = true;

    const reviews = await Review.find(filter)
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { product, customerName, customerLocation, rating, title, comment } = req.body;
    if (!customerName || !rating || !comment) {
      return res.status(400).json({ message: 'Name, rating, and review comment are required.' });
    }
    const review = await Review.create({
      product: product || null,
      user: req.user?._id || null,
      customerName: customerName.trim(),
      customerLocation: customerLocation || 'India',
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: title || '',
      comment: comment.trim(),
      isApproved: true,
    });
    await recalcProductRating(product);
    res.status(201).json({ review, message: 'Thank you for sharing your review!' });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/reviews/:id (Admin)
router.patch('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!review) return res.status(404).json({ message: 'Review not found.' });
    await recalcProductRating(review.product);
    res.json({ review, message: 'Review updated.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/reviews/:id (Admin)
router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (review) await recalcProductRating(review.product);
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
