const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    brandName: { type: String, default: 'SCRIBBILES' },
    tagline: { type: String, default: 'From the Hands of Nature' },
    announcementBar: {
      enabled: { type: Boolean, default: true },
      text: {
        type: String,
        default: 'Handcrafted in Tamil Nadu • Pan-India Delivery in 5–7 Business Days • Free Shipping on Orders Above ₹1,499',
      },
    },
    hero: {
      heading: { type: String, default: "Nature's Beauty, Captured Forever." },
      subtitle: {
        type: String,
        default: 'Handcrafted resin jewellery inspired by the little wonders of nature.',
      },
      primaryCtaText: { type: String, default: 'Shop Now' },
      secondaryCtaText: { type: String, default: 'Explore Collection' },
      bannerImage: { type: String, default: '/uploads/samples/hero-botanical-resin-suite.jpg' },
      bannerVideo: { type: String, default: '/uploads/hero/hero-bg.mp4' },
      accentImage: { type: String, default: '/uploads/samples/hero-layered-dewdrop-suite.jpg' },
    },
    shipping: {
      businessLocation: { type: String, default: 'Tamil Nadu, India' },
      coverage: { type: String, default: 'All over India' },
      estimatedDelivery: { type: String, default: '5–7 business days' },
      shippingCharge: { type: Number, default: 79, min: 0 },
      freeShippingThreshold: { type: Number, default: 1499, min: 0 },
      isShippingAvailable: { type: Boolean, default: true },
    },
    payment: {
      razorpayEnabled: { type: Boolean, default: true },
      codEnabled: { type: Boolean, default: true },
      codCharge: { type: Number, default: 0, min: 0 },
    },
    contact: {
      email: { type: String, default: '' },
      phone: { type: String, default: '+91 70104 37818' },
      whatsapp: { type: String, default: '917010437818' },
      location: { type: String, default: 'Tamil Nadu, India' },
      instagramUrl: { type: String, default: '' },
      facebookUrl: { type: String, default: '' },
      pinterestUrl: { type: String, default: '' },
      youtubeUrl: { type: String, default: '' },
    },
    about: {
      heading: { type: String, default: 'From the Hands of Nature' },
      intro: {
        type: String,
        default:
          'Scribbiles is a handmade jewellery brand inspired by the natural beauty around us. We transform nature-inspired elements into unique droplet resin jewellery, creating special pieces that bring creativity, elegance and a little touch of nature into everyday life.',
      },
      ourStory: {
        type: String,
        default:
          'Born in a sunlit studio in Tamil Nadu, Scribbiles began with a simple fascination: preserving the fleeting brilliance of morning dew, botanical petals, and organic hues inside crystal-clear resin droplets.',
      },
      ourInspiration: {
        type: String,
        default:
          'From monsoon raindrops resting on tender leaves to shimmering coastal sunlight and pressed wild blooms, every Scribbiles piece carries a quiet fragment of the natural world.',
      },
      craftsmanship: {
        type: String,
        default:
          'Each necklace, bracelet, and ring is hand-poured in small batches, cured with patience, delicately shaped, and hand-polished to a mirror-like glass finish—ensuring no two pieces are ever identical.',
      },
      mission: {
        type: String,
        default:
          'Our mission is to craft soulful, lightweight, enduring wearable art that connects modern elegance with authentic handmade craftsmanship from Tamil Nadu to doorsteps across India.',
      },
      aboutImage: { type: String, default: '/uploads/samples/hero-layered-dewdrop-suite.jpg' },
    },
    handmadeSection: {
      badge: { type: String, default: 'Handmade with Love' },
      heading: { type: String, default: 'Poured by Hand, Inspired by Earth' },
      description: {
        type: String,
        default:
          'Every Scribbiles droplet takes days of meticulous pouring, botanical placement, curing, and fine polishing in our Tamil Nadu workshop so you wear a miniature piece of nature.',
      },
      image: { type: String, default: '/uploads/samples/bracelet-blush-rose-gold-drops.jpg' },
    },
    instagramGallery: [
      {
        image: { type: String, required: true },
        caption: { type: String, default: '' },
      },
    ],
    policies: {
      privacyPolicy: {
        type: String,
        default:
          'SCRIBBILES values your privacy. We collect only the information necessary to process your jewellery orders, deliver across India, and provide responsive customer care. Your personal details and payment information are encrypted and never sold to third parties.',
      },
      termsAndConditions: {
        type: String,
        default:
          'Welcome to SCRIBBILES. Because every droplet resin piece is handcrafted in small batches, subtle variations in botanical inclusions, shimmer, and clarity are natural signatures of handmade artistry. Prices are listed in Indian Rupees (₹ INR) and are subject to updates through our store.',
      },
      shippingPolicy: {
        type: String,
        default:
          'We craft and dispatch all orders from Tamil Nadu, India. Delivery is available all over India with an estimated delivery window of 5–7 business days from dispatch. Tracking details are available inside your Scribbiles customer account.',
      },
      returnRefundPolicy: {
        type: String,
        default:
          'If your handcrafted jewellery arrives damaged in transit or with a manufacturing defect, please contact us within 48 hours of delivery with an unboxing photograph or video. Approved returns or replacements are processed promptly with full care.',
      },
      cancellationPolicy: {
        type: String,
        default:
          'Orders may be cancelled within 12 hours of placement or before they enter processing/shipping. Once dispatched from our studio in Tamil Nadu, orders cannot be cancelled.',
      },
    },
    faqs: [faqSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
