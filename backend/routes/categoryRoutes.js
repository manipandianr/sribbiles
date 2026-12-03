const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

function makeSlug(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// POST /api/categories (Admin)
router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const { name, slug, description, image, displayOrder, isActive } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required.' });
    const finalSlug = slug ? makeSlug(slug) : makeSlug(name);
    const category = await Category.create({
      name: name.trim(),
      slug: finalSlug,
      description: description || '',
      image: image || '',
      displayOrder: Number(displayOrder) || 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    res.status(201).json({ category, message: 'Category created.' });
  } catch (err) {
    next(err);
  }
});

// PUT /api/categories/:id (Admin)
router.put('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.slug) updates.slug = makeSlug(updates.slug);
    const category = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    res.json({ category, message: 'Category updated.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/categories/:id (Admin)
router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0) {
      return res.status(400).json({
        message: `Cannot delete category with ${productCount} linked products. Reassign products first.`,
      });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
