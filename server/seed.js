// Seed script to populate the database with sample candle products
// Run with: node seed.js

require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Lavender Dreams',
    description: 'A soothing blend of French lavender and vanilla, perfect for unwinding after a long day. Hand-poured with 100% natural soy wax and premium essential oils. Burns for up to 50 hours.',
    price: 28.99,
    image: 'https://images.unsplash.com/photo-1602607616974-fe5b0e9ec1e1?w=600',
    category: 'scented',
    status: 'available',
  },
  {
    name: 'Golden Hour Pillar',
    description: 'An elegant pillar candle with a warm amber glow. Made from pure beeswax with a cotton wick for a clean, steady flame. Perfect centerpiece for any room.',
    price: 34.99,
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600',
    category: 'pillar',
    status: 'available',
  },
  {
    name: 'Forest Pine Soy',
    description: 'Bring the freshness of evergreen forests into your home. This soy candle features crisp pine needles, cedar wood, and a hint of eucalyptus. Eco-friendly and long-lasting.',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1608181831718-2501a38bb2b1?w=600',
    category: 'soy',
    status: 'available',
  },
  {
    name: 'Rose Garden Beeswax',
    description: 'Delicate rose petals meet warm beeswax in this romantic candle. Perfect for date nights and special occasions. Each candle is adorned with dried rose buds.',
    price: 39.99,
    image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600',
    category: 'beeswax',
    status: 'available',
  },
  {
    name: 'Midnight Jasmine Votive',
    description: 'A set of elegant votive candles infused with exotic jasmine. Their compact size makes them perfect for creating ambient lighting throughout your space.',
    price: 18.99,
    image: 'https://images.unsplash.com/photo-1572726729207-a78d6feb18d7?w=600',
    category: 'votive',
    status: 'available',
  },
  {
    name: 'Cinnamon Spice Taper',
    description: 'Elegant taper candles with a warm cinnamon spice fragrance. Perfect for holiday dinners and festive gatherings. Set of 4 hand-dipped tapers.',
    price: 22.99,
    image: 'https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?w=600',
    category: 'taper',
    status: 'available',
  },
  {
    name: 'Geometric Marble',
    description: 'A stunning decorative candle with a geometric marble pattern. This art piece doubles as beautiful home decor even when not lit. Unscented for design-focused spaces.',
    price: 42.99,
    image: 'https://images.unsplash.com/photo-1636712156437-2085c5bf5ce5?w=600',
    category: 'decorative',
    status: 'available',
  },
  {
    name: 'Ocean Breeze',
    description: 'Capture the essence of the seaside with notes of sea salt, driftwood, and fresh ocean air. A refreshing addition to any bathroom or living space.',
    price: 26.99,
    image: 'https://images.unsplash.com/photo-1599446794254-42dfc9dbae60?w=600',
    category: 'scented',
    status: 'available',
  },
  {
    name: 'Vanilla Bean Luxe',
    description: 'Rich, creamy vanilla meets warm caramel in this indulgent candle. Triple-scented for maximum fragrance throw. A best-seller loved by thousands.',
    price: 31.99,
    image: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=600',
    category: 'soy',
    status: 'available',
  },
  {
    name: 'Crystal Geode',
    description: 'An eye-catching decorative candle inspired by natural crystal geodes. Each piece is uniquely hand-carved and painted. Makes an extraordinary gift.',
    price: 54.99,
    image: 'https://images.unsplash.com/photo-1616400619175-5beda3a17896?w=600',
    category: 'decorative',
    status: 'available',
  },
  {
    name: 'Eucalyptus Mint',
    description: 'Invigorate your senses with this refreshing blend of eucalyptus and cool mint. Perfect for home offices and meditation spaces. Clean-burning soy formula.',
    price: 27.99,
    image: 'https://images.unsplash.com/photo-1614607242094-b1b2cf769ff3?w=600',
    category: 'scented',
    status: 'available',
  },
  {
    name: 'Honeycomb Beeswax Pillars',
    description: 'Beautiful honeycomb-textured beeswax pillar candles. Set of 3 varying heights for a stunning display. Natural honey scent, no added fragrances.',
    price: 36.99,
    image: 'https://images.unsplash.com/photo-1602523961358-f9f03dd557db?w=600',
    category: 'beeswax',
    status: 'out-of-stock',
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.ATLAS_URI);
    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert sample products
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`Inserted ${inserted.length} sample products`);

    console.log('\n✅ Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seedDB();
