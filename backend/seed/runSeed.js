require('dotenv').config();
const connectDB = require('../config/db');
const { seedIfEmpty } = require('./seedData');

(async () => {
  try {
    await connectDB();
    await seedIfEmpty();
    console.log('Database seeding completed.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
})();
