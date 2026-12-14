const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const WebsiteSettings = require('../models/WebsiteSettings');

async function seedIfEmpty() {
  // 1. Ensure Admin Account
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@scribbiles.in').toLowerCase();
  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    await User.create({
      name: process.env.ADMIN_NAME || 'Scribbiles Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'ScribbilesAdmin@2026',
      role: 'admin',
      isActive: true,
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  // 2. Ensure WebsiteSettings
  let settings = await WebsiteSettings.findOne({ key: 'global' });
  if (!settings) {
    settings = await WebsiteSettings.create({
      key: 'global',
      instagramGallery: [
        { image: '/uploads/samples/hero-botanical-resin-suite.jpg', caption: 'Pressed floral droplets captured in clear resin' },
        { image: '/uploads/samples/bracelet-blush-rose-gold-drops.jpg', caption: 'Blush rose-gold droplet charm bracelet' },
        { image: '/uploads/samples/necklace-clear-cascade-worn.jpg', caption: 'Morning dew crystal cascade necklace' },
        { image: '/uploads/samples/bracelet-emerald-gold-drops.jpg', caption: 'Emerald canopy & gold leaf droplet bracelet' },
        { image: '/uploads/samples/ring-gold-droplets-hand.jpg', caption: 'Dainty triple-droplet ring handcrafted in Tamil Nadu' },
        { image: '/uploads/samples/bracelet-pastel-gold-foil-drops.jpg', caption: 'Pastel meadow teardrop charm bracelet' },
      ],
      faqs: [
        {
          question: 'Are Scribbiles jewellery pieces truly handmade?',
          answer:
            'Yes. Every Scribbiles necklace, bracelet, and ring is hand-poured in small batches in our Tamil Nadu studio using botanical inclusions, shimmer foils, and crystal-clear resin.',
        },
        {
          question: 'How long does delivery take across India?',
          answer:
            'We deliver all over India from Tamil Nadu. Estimated delivery is 5–7 business days from dispatch.',
        },
        {
          question: 'How do I care for handmade resin jewellery?',
          answer:
            'Avoid direct spray of perfumes, deodorants, or harsh chemicals, and store your pieces in the dry velvet pouch away from prolonged direct sunlight.',
        },
        {
          question: 'What payment methods do you accept?',
          answer:
            'You can pay securely online via Razorpay (UPI, Cards, Netbanking, Wallets) or select Cash on Delivery where available.',
        },
        {
          question: 'Can I track my order after placing it?',
          answer:
            'Yes! Log in to your Scribbiles account and open My Orders to see live updates from confirmation through delivery.',
        },
      ],
    });
    console.log('Seeded WebsiteSettings');
  }

  // 3. Ensure Categories
  const catCount = await Category.countDocuments();
  let catMap = {};
  if (catCount === 0) {
    const categories = await Category.insertMany([
      {
        name: 'Resin Necklaces / Chains',
        slug: 'necklaces',
        description: 'Hand-poured botanical and crystal dewdrop resin pendants on delicate chains.',
        image: '/uploads/samples/necklace-clear-cascade-worn.jpg',
        displayOrder: 1,
        isActive: true,
      },
      {
        name: 'Resin Bracelets',
        slug: 'bracelets',
        description: 'Lightweight droplet charm bracelets infused with real pressed flora and gold leaf.',
        image: '/uploads/samples/bracelet-blush-rose-gold-drops.jpg',
        displayOrder: 2,
        isActive: true,
      },
      {
        name: 'Resin Rings',
        slug: 'rings',
        description: 'Delicate sculpted and dangling droplet rings crafted for everyday elegance.',
        image: '/uploads/samples/ring-gold-droplets-closeup.jpg',
        displayOrder: 3,
        isActive: true,
      },
    ]);
    categories.forEach((c) => {
      catMap[c.slug] = c._id;
    });
    console.log('Seeded 3 categories');
  } else {
    const existingCats = await Category.find();
    existingCats.forEach((c) => {
      catMap[c.slug] = c._id;
    });
  }

  // 4. Ensure Sample Products using the uploaded reference images
  const prodCount = await Product.countDocuments();
  if (prodCount === 0 && catMap.necklaces && catMap.bracelets && catMap.rings) {
    const sampleProducts = [
      {
        name: 'Morning Dew Cascade Resin Necklace',
        slug: 'morning-dew-cascade-resin-necklace',
        description:
          'An ethereal cascading necklace crafted with crystal-clear water-droplet resin beads suspended along an ultra-fine invisible filament chain, finished with a luminous central teardrop.',
        category: catMap.necklaces,
        images: [
          { url: '/uploads/samples/necklace-clear-cascade-worn.jpg' },
          { url: '/uploads/samples/hero-layered-dewdrop-suite.jpg' },
        ],
        price: 1299,
        originalPrice: 1599,
        sku: 'SCR-NCK-001',
        stock: 14,
        variantType: 'Chain Length',
        variants: [
          { label: '16 inches (Collar)', priceAdjustment: 0, stock: 7 },
          { label: '18 inches (Standard)', priceAdjustment: 0, stock: 7 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
      },
      {
        name: 'Emerald & Gold Leaf Teardrop Necklace',
        slug: 'emerald-gold-leaf-teardrop-necklace',
        description:
          'Deep forest emerald resin swirled with 24k-style gold leaf flakes, encased inside a brushed champagne gold teardrop bezel on a sleek torque chain.',
        category: catMap.necklaces,
        images: [
          { url: '/uploads/samples/tile-emerald-gold-necklace.jpg' },
        ],
        price: 1149,
        originalPrice: 1399,
        sku: 'SCR-NCK-002',
        stock: 10,
        variantType: 'Chain Finish',
        variants: [
          { label: 'Champagne Gold Torque', priceAdjustment: 0, stock: 6 },
          { label: 'Classic Link Chain', priceAdjustment: 0, stock: 4 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: true,
      },
      {
        name: 'Pressed Forget-Me-Not Botanical Necklace',
        slug: 'pressed-forget-me-not-botanical-necklace',
        description:
          'Real dried forget-me-not azure blooms and delicate golden baby’s breath preserved forever inside a glass-clear resin teardrop pendant.',
        category: catMap.necklaces,
        images: [
          { url: '/uploads/samples/hero-botanical-resin-suite.jpg' },
        ],
        price: 1399,
        originalPrice: 1699,
        sku: 'SCR-NCK-003',
        stock: 8,
        variantType: 'Chain Length',
        variants: [
          { label: '18 inches', priceAdjustment: 0, stock: 5 },
          { label: '20 inches', priceAdjustment: 100, stock: 3 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
      },
      {
        name: 'Layered Dewdrop Gold Chain Suite',
        slug: 'layered-dewdrop-gold-chain-suite',
        description:
          'Multi-strand champagne gold chains adorned with shimmering clear resin raindrop charms that catch natural light from every angle.',
        category: catMap.necklaces,
        images: [
          { url: '/uploads/samples/hero-layered-dewdrop-suite.jpg' },
          { url: '/uploads/samples/necklace-clear-cascade-worn.jpg' },
        ],
        price: 1799,
        originalPrice: 2199,
        sku: 'SCR-NCK-004',
        stock: 6,
        variantType: 'Edition',
        variants: [
          { label: '3-Layer Necklace', priceAdjustment: 0, stock: 4 },
          { label: 'Full Necklace + Bracelet Set', priceAdjustment: 450, stock: 2 },
        ],
        status: 'Active',
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
      },
      {
        name: 'Rose Blush Gold-Flake Droplet Bracelet',
        slug: 'rose-blush-gold-flake-droplet-bracelet',
        description:
          'Warm rose-tinted resin teardrops suspended with delicate copper-gold foil flecks along a luminous rose-gold link bracelet.',
        category: catMap.bracelets,
        images: [
          { url: '/uploads/samples/bracelet-blush-rose-gold-drops.jpg' },
        ],
        price: 1099,
        originalPrice: 1349,
        sku: 'SCR-BRC-001',
        stock: 15,
        variantType: 'Wrist Fit',
        variants: [
          { label: 'Adjustable (6.5–7.5 in)', priceAdjustment: 0, stock: 15 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: true,
      },
      {
        name: 'Emerald Canopy Gold-Foil Charm Bracelet',
        slug: 'emerald-canopy-gold-foil-charm-bracelet',
        description:
          'Inspired by rain-kissed forest leaves, this chunky gold link bracelet features twelve hand-poured emerald resin droplets shimmering with gold leaf.',
        category: catMap.bracelets,
        images: [
          { url: '/uploads/samples/bracelet-emerald-gold-drops.jpg' },
        ],
        price: 1249,
        originalPrice: 1499,
        sku: 'SCR-BRC-002',
        stock: 11,
        variantType: 'Wrist Fit',
        variants: [
          { label: 'Standard Adjustable', priceAdjustment: 0, stock: 11 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
      },
      {
        name: 'Pastel Meadow Multi-Droplet Bracelet',
        slug: 'pastel-meadow-multi-droplet-bracelet',
        description:
          'Soft aqua mist, blush quartz, honey amber, and crystal-clear resin teardrops flecked with gold leaf on an heirloom champagne gold chain.',
        category: catMap.bracelets,
        images: [
          { url: '/uploads/samples/bracelet-pastel-gold-foil-drops.jpg' },
          { url: '/uploads/samples/tile-pastel-charm-bracelet.jpg' },
        ],
        price: 1199,
        originalPrice: 1449,
        sku: 'SCR-BRC-003',
        stock: 12,
        variantType: 'Wrist Fit',
        variants: [
          { label: 'Adjustable (6.5–7.5 in)', priceAdjustment: 0, stock: 12 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: false,
      },
      {
        name: 'Pressed Fern Botanical Teardrop Bracelet',
        slug: 'pressed-fern-botanical-teardrop-bracelet',
        description:
          'A single miniature wild fern frond suspended inside sage-tinted translucent resin and framed in warm gold along a fine dainty chain.',
        category: catMap.bracelets,
        images: [
          { url: '/uploads/samples/tile-fern-botanical-bracelet.jpg' },
        ],
        price: 899,
        originalPrice: 1099,
        sku: 'SCR-BRC-004',
        stock: 18,
        variantType: 'Wrist Fit',
        variants: [
          { label: 'Adjustable with Extender', priceAdjustment: 0, stock: 18 },
        ],
        status: 'Active',
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: true,
      },
      {
        name: 'Smoky Quartz Droplet Link Bracelet',
        slug: 'smoky-quartz-droplet-link-bracelet',
        description:
          'Earthy smoky-taupe translucent resin droplets clustered along an antique gold oval link bracelet for effortless organic warmth.',
        category: catMap.bracelets,
        images: [
          { url: '/uploads/samples/tile-smoky-quartz-bracelet.jpg' },
        ],
        price: 1149,
        originalPrice: 1399,
        sku: 'SCR-BRC-005',
        stock: 4,
        variantType: 'Wrist Fit',
        variants: [
          { label: 'Standard Adjustable', priceAdjustment: 0, stock: 4 },
        ],
        status: 'Active',
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: false,
      },
      {
        name: 'Celestial Night Sky Droplet Bracelet',
        slug: 'celestial-night-sky-droplet-bracelet',
        description:
          'Midnight indigo resin infused with micro-starlight shimmer inside a sleek teardrop gold bezel.',
        category: catMap.bracelets,
        images: [
          { url: '/uploads/samples/tile-celestial-galaxy-bracelet.jpg' },
        ],
        price: 849,
        originalPrice: 999,
        sku: 'SCR-BRC-006',
        stock: 9,
        variantType: 'Wrist Fit',
        variants: [
          { label: 'Adjustable Chain', priceAdjustment: 0, stock: 9 },
        ],
        status: 'Active',
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
      },
      {
        name: 'Champagne Gold Triple-Droplet Open Ring',
        slug: 'champagne-gold-triple-droplet-open-ring',
        description:
          'Sculptural open-cuff gold ring featuring three delicately swaying crystal dewdrop charms paired with a luminous solitaire droplet accent.',
        category: catMap.rings,
        images: [
          { url: '/uploads/samples/ring-gold-droplets-closeup.jpg' },
          { url: '/uploads/samples/ring-gold-droplets-hand.jpg' },
        ],
        price: 749,
        originalPrice: 949,
        sku: 'SCR-RNG-001',
        stock: 16,
        variantType: 'Ring Size',
        variants: [
          { label: 'Adjustable Free Size', priceAdjustment: 0, stock: 16 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: true,
      },
      {
        name: 'Dainty Dewdrop Garland Finger Ring',
        slug: 'dainty-dewdrop-garland-finger-ring',
        description:
          'Delicate beaded gold band draped with alternating teardrop and round crystal dewdrop charms that move gracefully with your hand.',
        category: catMap.rings,
        images: [
          { url: '/uploads/samples/ring-gold-droplets-hand.jpg' },
          { url: '/uploads/samples/ring-gold-droplets-closeup.jpg' },
        ],
        price: 799,
        originalPrice: 999,
        sku: 'SCR-RNG-002',
        stock: 12,
        variantType: 'Ring Size',
        variants: [
          { label: 'Size 6 (US) / 12 (IN)', priceAdjustment: 0, stock: 4 },
          { label: 'Size 7 (US) / 14 (IN)', priceAdjustment: 0, stock: 4 },
          { label: 'Size 8 (US) / 16 (IN)', priceAdjustment: 0, stock: 4 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
      },
      {
        name: 'Silver Heart & Teardrop Dew Ring',
        slug: 'silver-heart-teardrop-dew-ring',
        description:
          'Minimalist sterling-tone open heart band linked to a suspended clear resin teardrop charm.',
        category: catMap.rings,
        images: [
          { url: '/uploads/samples/ring-silver-heart-teardrop.jpg' },
        ],
        price: 649,
        originalPrice: 799,
        sku: 'SCR-RNG-003',
        stock: 20,
        variantType: 'Ring Size',
        variants: [
          { label: 'Adjustable Free Size', priceAdjustment: 0, stock: 20 },
        ],
        status: 'Active',
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
      },
      {
        name: 'Pressed Blossom Four-Petal Resin Ring',
        slug: 'pressed-blossom-four-petal-resin-ring',
        description:
          'Translucent blush, cornflower blue, and sunlit yellow resin petals arranged into an airy botanical bloom on an adjustable gold band.',
        category: catMap.rings,
        images: [
          { url: '/uploads/samples/tile-blossom-petal-ring.jpg' },
        ],
        price: 699,
        originalPrice: 899,
        sku: 'SCR-RNG-004',
        stock: 3,
        variantType: 'Ring Size',
        variants: [
          { label: 'Adjustable Free Size', priceAdjustment: 0, stock: 3 },
        ],
        status: 'Active',
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: false,
      },
    ];

    const createdProducts = await Product.insertMany(sampleProducts);
    console.log(`Seeded ${createdProducts.length} sample products`);

    // 5. Seed initial customer reviews
    const reviewCount = await Review.countDocuments();
    if (reviewCount === 0) {
      await Review.insertMany([
        {
          product: createdProducts[0]._id,
          customerName: 'Ananya Krishnan',
          customerLocation: 'Chennai, Tamil Nadu',
          rating: 5,
          title: 'Looks like real morning dew!',
          comment:
            'The clarity of the resin droplets is surreal. It feels featherlight on the collarbone and arrived beautifully packed in 5 days.',
          isApproved: true,
          isFeaturedOnHome: true,
        },
        {
          product: createdProducts[4]._id,
          customerName: 'Meera Subramanian',
          customerLocation: 'Coimbatore, Tamil Nadu',
          rating: 5,
          title: 'Pure handmade luxury',
          comment:
            'Ordered the Rose Blush Droplet Bracelet for my sister’s birthday. The gold-flake shimmer inside each droplet looks so delicate and refined.',
          isApproved: true,
          isFeaturedOnHome: true,
        },
        {
          product: createdProducts[10]._id,
          customerName: 'Kavya Nair',
          customerLocation: 'Bengaluru, Karnataka',
          rating: 5,
          title: 'My everyday signature ring',
          comment:
            'The dangling droplets catch the light every time I move my hand. Truly feels like a little piece of nature captured in gold.',
          isApproved: true,
          isFeaturedOnHome: true,
        },
      ]);
      await Product.findByIdAndUpdate(createdProducts[0]._id, { reviewCount: 1, ratingAverage: 5 });
      await Product.findByIdAndUpdate(createdProducts[4]._id, { reviewCount: 1, ratingAverage: 5 });
      await Product.findByIdAndUpdate(createdProducts[10]._id, { reviewCount: 1, ratingAverage: 5 });
    }
  }

  // 6. Ensure Resin Earrings category & 8 HD earring products exist
  let earCat = await Category.findOne({ slug: 'earrings' });
  if (!earCat) {
    earCat = await Category.create({
      name: 'Resin Earrings',
      slug: 'earrings',
      description: 'Weightless, crystal-clear water-droplet and botanical resin earrings handcrafted in Tamil Nadu.',
      image: '/uploads/samples/earring-cascade-wire.jpg',
      displayOrder: 4,
      isActive: true,
    });
  }
  const earringSamples = [
    {
      name: 'Cascade Dewdrop Invisible-Wire Earrings',
      slug: 'cascade-dewdrop-invisible-wire-earrings',
      description: 'Delicate cascading clear water-droplet resin beads suspended along invisible strands with sterling-tone hooks.',
      price: 749,
      originalPrice: 949,
      sku: 'SCR-EAR-001',
      stock: 15,
      images: [{ url: '/uploads/samples/earring-cascade-wire.jpg' }],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
    },
    {
      name: 'Crimson Berry Teardrop Resin Earrings',
      slug: 'crimson-berry-teardrop-resin-earrings',
      description: 'Glossy translucent crimson-red resin teardrops paired with warm gold hooks for a vibrant everyday statement.',
      price: 599,
      originalPrice: 799,
      sku: 'SCR-EAR-002',
      stock: 18,
      images: [{ url: '/uploads/samples/earring-crimson-shell.jpg' }],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
    },
    {
      name: 'Liquid Light Sculptural Teardrop Studs',
      slug: 'liquid-light-sculptural-teardrop-studs',
      description: 'Sculptural crystal-clear resin teardrop studs that catch sunlight and cast luminous water-caustic reflections.',
      price: 699,
      originalPrice: 899,
      sku: 'SCR-EAR-003',
      stock: 12,
      images: [{ url: '/uploads/samples/earring-liquid-light-studs.jpg' }],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
    },
    {
      name: 'Crystal Raindrop Cluster Drop Earrings',
      slug: 'crystal-raindrop-cluster-drop-earrings',
      description: 'Multi-droplet clear resin cluster earrings with mirror-like glass clarity, lightweight for all-day wear.',
      price: 849,
      originalPrice: 1099,
      sku: 'SCR-EAR-004',
      stock: 10,
      images: [{ url: '/uploads/samples/earring-cluster-gold-stand.jpg' }],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
    },
    {
      name: 'Azure & Clear Twin-Droplet Earrings',
      slug: 'azure-clear-twin-droplet-earrings',
      description: 'Dual invisible-wire drop earrings pairing an aqua-blue resin droplet with a pure clear crystal teardrop.',
      price: 699,
      originalPrice: 899,
      sku: 'SCR-EAR-005',
      stock: 14,
      images: [{ url: '/uploads/samples/earring-aqua-twin-drop.jpg' }],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
    },
    {
      name: 'Minimalist Clear Dewdrop Stud Drops',
      slug: 'minimalist-clear-dewdrop-stud-drops',
      description: 'Airy minimalist transparent teardrop resin drops suspended from delicate crystal stud posts.',
      price: 549,
      originalPrice: 699,
      sku: 'SCR-EAR-006',
      stock: 20,
      images: [{ url: '/uploads/samples/earring-minimalist-silk.jpg' }],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: true,
    },
    {
      name: 'Pure Crystal Hook Teardrop Earrings',
      slug: 'pure-crystal-hook-teardrop-earrings',
      description: 'Classic hand-poured clear resin teardrops on sleek sterling-silver hooks for effortless elegance.',
      price: 599,
      originalPrice: 749,
      sku: 'SCR-EAR-007',
      stock: 16,
      images: [{ url: '/uploads/samples/earring-crystal-hook.jpg' }],
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: false,
    },
    {
      name: 'Sky-Blue Elongated Icicle Droplet Earrings',
      slug: 'sky-blue-elongated-icicle-droplet-earrings',
      description: 'Slender elongated sky-blue translucent resin teardrops crafted for graceful movement.',
      price: 649,
      originalPrice: 849,
      sku: 'SCR-EAR-008',
      stock: 11,
      images: [{ url: '/uploads/samples/earring-sky-icicle.jpg' }],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
    },
  ];
  for (const ear of earringSamples) {
    const exists = await Product.exists({ sku: ear.sku });
    if (!exists) {
      await Product.create({ ...ear, category: earCat._id, status: 'Active' });
    }
  }

  // 6b. Replace Resin Necklaces / Chains with the 14 uploaded invisible-wire droplet necklace images
  const neckCat = await Category.findOne({ slug: 'necklaces' });
  if (neckCat) {
    const hasNewNecklaces = await Product.exists({ sku: 'SCR-NCK-101' });
    if (!hasNewNecklaces) {
      await Product.deleteMany({ category: neckCat._id });
      const newNecklaces = [
        ['Asymmetric Dewdrop Lariat Necklace', 999, 1299, 'SCR-NCK-101', '/uploads/samples/necklace-new-1.jpg', true, true, true],
        ['Sunlit Beach Y-Drop Resin Necklace', 1099, 1399, 'SCR-NCK-102', '/uploads/samples/necklace-new-2.jpg', true, true, true],
        ['Minimalist Floating Solitaire Lariat', 949, 1199, 'SCR-NCK-103', '/uploads/samples/necklace-new-3.jpg', false, true, false],
        ['Pure Raindrop Collar Necklace', 899, 1149, 'SCR-NCK-104', '/uploads/samples/necklace-new-4.jpg', true, false, true],
        ['Double-Strand Cascade Dew Lariat', 1149, 1449, 'SCR-NCK-105', '/uploads/samples/necklace-new-5.jpg', false, true, false],
        ['Layered Twin-Strand Dewdrop Necklace', 1199, 1499, 'SCR-NCK-106', '/uploads/samples/necklace-new-6.jpg', true, true, true],
        ['Bridal Waterfall Triple-Drop Necklace', 1399, 1699, 'SCR-NCK-107', '/uploads/samples/necklace-new-7.jpg', true, true, false],
        ['Triple-Strand Clear Teardrop Lariat', 1299, 1599, 'SCR-NCK-108', '/uploads/samples/necklace-new-8.jpg', false, true, false],
        ['Golden Hour Y-Drop Dew Necklace', 999, 1249, 'SCR-NCK-109', '/uploads/samples/necklace-new-9.jpg', false, false, true],
        ['Ethereal Three-Line Droplet Cascade', 1349, 1649, 'SCR-NCK-110', '/uploads/samples/necklace-new-10.jpg', false, true, false],
        ['Five-Drop Floating Teardrop Collar', 1049, 1349, 'SCR-NCK-111', '/uploads/samples/necklace-new-11.jpg', true, true, false],
        ['Horizon Single-Teardrop Invisible Chain', 849, 1099, 'SCR-NCK-112', '/uploads/samples/necklace-new-12.jpg', false, false, true],
        ['Diagonal Raindrop Y-Cascade Necklace', 999, 1299, 'SCR-NCK-113', '/uploads/samples/necklace-new-13.jpg', false, true, false],
        ['Morning Mist Cluster Dewdrop Necklace', 1299, 1599, 'SCR-NCK-114', '/uploads/samples/necklace-new-14.jpg', true, true, true],
      ];
      await Product.insertMany(
        newNecklaces.map(([name, price, originalPrice, sku, img, isFeatured, isNewArrival, isBestSeller]) => ({
          name,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          description: 'Handcrafted crystal-clear droplet resin necklace suspended on an ultra-fine invisible filament.',
          category: neckCat._id,
          images: [{ url: img }],
          price,
          originalPrice,
          sku,
          stock: 12,
          status: 'Active',
          isFeatured,
          isNewArrival,
          isBestSeller,
        }))
      );
    }
  }

  // 6c. Replace Resin Rings with the 12 uploaded ring images
  const ringCat = await Category.findOne({ slug: 'rings' });
  if (ringCat) {
    const hasNewRings = await Product.exists({ sku: 'SCR-RNG-101' });
    if (!hasNewRings) {
      await Product.deleteMany({ category: ringCat._id });
      const newRings = [
        ['Gold Chain Multi-Droplet Finger Ring', 699, 899, 'SCR-RNG-101', '/uploads/samples/ring-new-1.jpg', true, true, true],
        ['Silver Dainty Garland Dew Ring', 649, 849, 'SCR-RNG-102', '/uploads/samples/ring-new-2.jpg', true, true, true],
        ['Minimalist Gold Solitaire Droplet Ring', 599, 799, 'SCR-RNG-103', '/uploads/samples/ring-new-3.jpg', false, true, false],
        ['Beaded Gold Crystal Garland Ring', 749, 949, 'SCR-RNG-104', '/uploads/samples/ring-new-4.jpg', true, false, true],
        ['Double-Finger Drape Droplet Chain Ring', 899, 1149, 'SCR-RNG-105', '/uploads/samples/ring-new-5.jpg', true, true, false],
        ['Silver Heart & Teardrop Dew Ring', 649, 799, 'SCR-RNG-106', '/uploads/samples/ring-new-6.jpg', false, true, false],
        ['Sculpted Wave Gold Teardrop Ring', 799, 999, 'SCR-RNG-107', '/uploads/samples/ring-new-7.jpg', true, true, true],
        ['Twin-Band Beaded Droplet Ring Set', 849, 1099, 'SCR-RNG-108', '/uploads/samples/ring-new-8.jpg', false, true, false],
        ['Pave Band Five-Teardrop Gold Ring', 899, 1149, 'SCR-RNG-109', '/uploads/samples/ring-new-9.jpg', true, false, true],
        ['Silver Crystal Fringe Finger Ring', 699, 899, 'SCR-RNG-110', '/uploads/samples/ring-new-10.jpg', false, true, false],
        ['Hand-Chain Dewdrop Ring Bracelet', 999, 1299, 'SCR-RNG-111', '/uploads/samples/ring-new-11.jpg', true, true, true],
        ['Sparkle Mesh Lariat Finger Ring', 649, 849, 'SCR-RNG-112', '/uploads/samples/ring-new-12.jpg', false, true, false],
      ];
      await Product.insertMany(
        newRings.map(([name, price, originalPrice, sku, img, isFeatured, isNewArrival, isBestSeller]) => ({
          name,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          description: 'Handcrafted droplet ring designed for delicate sparkle and comfortable everyday wear.',
          category: ringCat._id,
          images: [{ url: img }],
          price,
          originalPrice,
          sku,
          stock: 15,
          variantType: 'Ring Size',
          variants: [{ label: 'Adjustable Free Size', priceAdjustment: 0, stock: 15 }],
          status: 'Active',
          isFeatured,
          isNewArrival,
          isBestSeller,
        }))
      );
    }
  }

  // 6d. Replace Resin Bracelets with the 15 uploaded bracelet images
  const braceCat = await Category.findOne({ slug: 'bracelets' });
  if (braceCat) {
    const hasNewBracelets = await Product.exists({ sku: 'SCR-BRC-101' });
    if (!hasNewBracelets) {
      await Product.deleteMany({ category: braceCat._id });
      const newBracelets = [
        ['Elm Dewdrop Invisible Wristlet', 749, 999, 'SCR-BRC-101', '/uploads/samples/bracelet-new-1.jpg', true, true, true],
        ['Garden Mist Hand-Chain Bracelet', 899, 1149, 'SCR-BRC-102', '/uploads/samples/bracelet-new-2.jpg', true, true, true],
        ['Meadow Dew Slave Hand-Bracelet', 899, 1149, 'SCR-BRC-103', '/uploads/samples/bracelet-new-3.jpg', false, true, false],
        ['Minimalist Clear Bubble Wristlet', 699, 899, 'SCR-BRC-104', '/uploads/samples/bracelet-new-4.jpg', true, false, true],
        ['Twin-Strand Crystal Dew Bracelet', 849, 1099, 'SCR-BRC-105', '/uploads/samples/bracelet-new-5.jpg', false, true, false],
        ['Tropical Raindrop Crystal Bracelet', 799, 999, 'SCR-BRC-106', '/uploads/samples/bracelet-new-6.jpg', true, true, true],
        ['Triple-Layer Silver Dew Bracelet', 999, 1299, 'SCR-BRC-107', '/uploads/samples/bracelet-new-7.jpg', true, true, false],
        ['Azure Pearl Multi-Wire Bracelet', 849, 1099, 'SCR-BRC-108', '/uploads/samples/bracelet-new-8.jpg', false, true, false],
        ['Pure Faceted Quartz Bead Bracelet', 799, 999, 'SCR-BRC-109', '/uploads/samples/bracelet-new-9.jpg', false, false, true],
        ['Sky-Drop Dainty Silver Chain Bracelet', 749, 949, 'SCR-BRC-110', '/uploads/samples/bracelet-new-10.jpg', false, true, false],
        ['Bridal Pearl & Dew Cluster Bracelet', 1099, 1399, 'SCR-BRC-111', '/uploads/samples/bracelet-new-11.jpg', true, true, true],
        ['Jasmine Dewdrop Layered Bracelet', 899, 1149, 'SCR-BRC-112', '/uploads/samples/bracelet-new-12.jpg', false, true, false],
        ['Botanical Leaf Floating Dew Wristlet', 699, 899, 'SCR-BRC-113', '/uploads/samples/bracelet-new-13.jpg', true, false, false],
        ['Crystal Orb Stacked Trio Bracelet', 1149, 1449, 'SCR-BRC-114', '/uploads/samples/bracelet-new-14.jpg', false, true, true],
        ['Sunlit Dewdrop Hand-Chain Suite', 949, 1199, 'SCR-BRC-115', '/uploads/samples/bracelet-new-15.jpg', true, true, false],
      ];
      await Product.insertMany(
        newBracelets.map(([name, price, originalPrice, sku, img, isFeatured, isNewArrival, isBestSeller]) => ({
          name,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          description: 'Handcrafted droplet bracelet designed for effortless shimmer and everyday botanical elegance.',
          category: braceCat._id,
          images: [{ url: img }],
          price,
          originalPrice,
          sku,
          stock: 14,
          variantType: 'Wrist Fit',
          variants: [{ label: 'Adjustable (6.5–7.5 in)', priceAdjustment: 0, stock: 14 }],
          status: 'Active',
          isFeatured,
          isNewArrival,
          isBestSeller,
        }))
      );
    }
  }

  // 7. Seed Sample Welcome Coupon
  const couponCount = await Coupon.countDocuments();
  if (couponCount === 0) {
    await Coupon.create({
      code: 'NATURE10',
      description: '10% off on handcrafted Scribbiles orders above ₹999',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 999,
      maxDiscountAmount: 400,
      isActive: true,
    });
    console.log('Seeded welcome coupon NATURE10');
  }
}

module.exports = { seedIfEmpty };
