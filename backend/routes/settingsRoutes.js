const express = require('express');
const WebsiteSettings = require('../models/WebsiteSettings');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

async function ensureSettings() {
  let settings = await WebsiteSettings.findOne({ key: 'global' });
  if (!settings) {
    settings = await WebsiteSettings.create({ key: 'global' });
  }
  return settings;
}

// GET /api/settings (public storefront settings - never exposes secrets)
router.get('/', async (req, res, next) => {
  try {
    const settings = await ensureSettings();
    res.json({
      settings,
      razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings (Admin)
router.put('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const existing = await ensureSettings();
    const updatableSections = [
      'brandName',
      'tagline',
      'announcementBar',
      'hero',
      'shipping',
      'payment',
      'contact',
      'about',
      'handmadeSection',
      'instagramGallery',
      'policies',
      'faqs',
    ];
    for (const key of updatableSections) {
      if (req.body[key] !== undefined) {
        existing[key] = req.body[key];
      }
    }
    await existing.save();
    res.json({ settings: existing, message: 'Website settings saved successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
