const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

function makeSlug(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function generateUniqueSlug(name, excludeId = null) {
  const base = makeSlug(name) || 'scribbiles-piece';
  let candidate = base;
  let counter = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Product.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${counter++}`;
  }
}

// GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      inStock,
      featured,
      newArrival,
      bestSeller,
      status,
      includeInactive,
      sort,
      limit,
      page,
    } = req.query;

    const filter = {};

    if (includeInactive !== 'true') {
      filter.status = 'Active';
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    if (category && category !== 'all') {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.json({ products: [], total: 0, page: 1, pages: 1 });
        }
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { sku: regex }];
    }

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (inStock === 'out') filter.stock = { $lte: 0 };
    if (featured === 'true') filter.isFeatured = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (bestSeller === 'true') filter.isBestSeller = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'newest') sortObj = { isNewArrival: -1, createdAt: -1 };
    else if (sort === 'bestseller') sortObj = { isBestSeller: -1, createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 48));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:idOrSlug
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const param = req.params.idOrSlug;
    const query = param.match(/^[0-9a-fA-F]{24}$/) ? { _id: param } : { slug: param.toLowerCase() };
    const product = await Product.findOne(query).populate('category', 'name slug');
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category?._id,
      status: 'Active',
    })
      .populate('category', 'name slug')
      .limit(4);

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
});

// POST /api/products (Admin)
router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.name || !data.category || data.price === undefined || !data.sku) {
      return res.status(400).json({ message: 'Name, category, price, and SKU are required.' });
    }
    data.slug = await generateUniqueSlug(data.slug || data.name);
    data.price = Number(data.price);
    data.originalPrice = data.originalPrice ? Number(data.originalPrice) : 0;
    data.stock = Number(data.stock || 0);
    if (data.originalPrice > data.price) {
      data.discountPercentage =
        data.discountPercentage !== undefined && data.discountPercentage !== ''
          ? Number(data.discountPercentage)
          : Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100);
    } else {
      data.discountPercentage = 0;
    }

    const product = await Product.create(data);
    const populated = await Product.findById(product._id).populate('category', 'name slug');
    res.status(201).json({ product: populated, message: 'Product created successfully.' });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id (Admin)
router.put('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Product not found.' });

    const updates = { ...req.body };
    if (updates.name && updates.name !== existing.name && !updates.slug) {
      updates.slug = await generateUniqueSlug(updates.name, existing._id);
    } else if (updates.slug) {
      updates.slug = await generateUniqueSlug(updates.slug, existing._id);
    }

    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.originalPrice !== undefined) updates.originalPrice = Number(updates.originalPrice);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);

    const nextPrice = updates.price !== undefined ? updates.price : existing.price;
    const nextOrig =
      updates.originalPrice !== undefined ? updates.originalPrice : existing.originalPrice;

    if (nextOrig && nextOrig > nextPrice) {
      updates.discountPercentage = Math.round(((nextOrig - nextPrice) / nextOrig) * 100);
    } else if (updates.price !== undefined || updates.originalPrice !== undefined) {
      updates.discountPercentage = 0;
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');

    res.json({ product: updated, message: 'Product updated successfully.' });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/products/:id/quick (Admin quick price/stock/status/flag update)
router.patch('/:id/quick', protect, requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const allowed = [
      'price',
      'originalPrice',
      'stock',
      'status',
      'isFeatured',
      'isNewArrival',
      'isBestSeller',
      'category',
    ];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        product[key] = req.body[key];
      }
    }
    if (product.originalPrice > product.price) {
      product.discountPercentage = Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      );
    } else {
      product.discountPercentage = 0;
    }
    await product.save();
    const populated = await Product.findById(product._id).populate('category', 'name slug');
    res.json({ product: populated, message: 'Updated.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
