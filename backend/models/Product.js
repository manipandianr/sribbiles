const mongoose = require('mongoose');

const variantOptionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    priceAdjustment: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: [true, 'Product description is required'], trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
      },
    ],
    price: { type: Number, required: [true, 'Product price is required'], min: 0 },
    originalPrice: { type: Number, min: 0, default: 0 },
    discountPercentage: { type: Number, min: 0, max: 95, default: 0 },
    sku: { type: String, required: [true, 'SKU is required'], unique: true, trim: true, uppercase: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    variantType: { type: String, trim: true, default: '' },
    variants: [variantOptionSchema],
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    careInstructions: {
      type: String,
      default:
        'Keep away from direct harsh perfumes, sprays, and prolonged water immersion. Wipe gently with a soft dry microfiber cloth and store in your Scribbiles pouch.',
    },
    ratingAverage: { type: Number, default: 5 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.pre('validate', function computeDiscount(next) {
  if (this.originalPrice && this.originalPrice > this.price && !this.discountPercentage) {
    this.discountPercentage = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  } else if (this.originalPrice && this.originalPrice <= this.price) {
    this.discountPercentage = 0;
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', sku: 'text' });

module.exports = mongoose.model('Product', productSchema);
