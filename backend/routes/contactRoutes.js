const express = require('express');
const ContactMessage = require('../models/ContactMessage');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/contact
router.post('/', async (req, res, next) => {
  try {
    const { name, email, mobile, message } = req.body;
    if (!name || !email || !mobile || !message) {
      return res.status(400).json({ message: 'Please fill in all fields.' });
    }
    const created = await ContactMessage.create({ name, email, mobile, message });
    res.status(201).json({
      contactMessage: created,
      message: 'Thank you for reaching out! Our studio in Tamil Nadu will respond shortly.',
    });
  } catch (err) {
    next(err);
  }
});

// Admin GET/PATCH/DELETE
router.get('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json({ messageItem: msg });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    await ContactMessage.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
