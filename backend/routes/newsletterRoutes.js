const express = require('express');
const Newsletter = require('../models/Newsletter');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    const exists = await Newsletter.findOne({ email });
    if (exists) {
      return res.json({ message: 'You are already subscribed to Scribbiles updates.' });
    }
    await Newsletter.create({ email });
    res.status(201).json({ message: 'Welcome to the Scribbiles circle! Thank you for subscribing.' });
  } catch (err) {
    next(err);
  }
});

router.get('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const subscribers = await Newsletter.find().sort({ createdAt: -1 });
    res.json({ subscribers });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
