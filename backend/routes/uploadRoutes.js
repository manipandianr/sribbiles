const express = require('express');
const fs = require('fs');
const upload = require('../middleware/upload');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/upload (Admin single or multiple image uploads)
router.post('/', protect, requireAdmin, upload.array('images', 10), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one image to upload.' });
    }

    const uploaded = [];
    const useCloud = isCloudinaryConfigured();

    for (const file of req.files) {
      if (useCloud) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'scribbiles/products',
        });
        fs.unlink(file.path, () => {});
        uploaded.push({
          url: result.secure_url,
          publicId: result.public_id,
        });
      } else {
        uploaded.push({
          url: `/uploads/products/${file.filename}`,
          publicId: '',
        });
      }
    }

    res.status(201).json({ images: uploaded });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
