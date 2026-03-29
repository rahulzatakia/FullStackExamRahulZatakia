/**
 * Database Setup Script
 * Run this once to create all SQL tables and seed sample MongoDB products.
 * Usage: node src/config/dbSetup.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const { connectMongoDB } = require('./mongodb');
const { testPGConnection } = require('./postgres');
const UserModel = require('../models/sql/User');
const OrderModel = require('../models/sql/Order');
const Product = require('../models/mongodb/Product');

async function setup() {
  console.log('🔧 Starting database setup...\n');

  // Connect to both databases
  await connectMongoDB();
  console.log('✅ MongoDB connected');

  await testPGConnection();
  console.log('✅ PostgreSQL connected\n');

  // Create SQL tables
  console.log('📋 Creating SQL tables...');
  await UserModel.createTable();
  console.log('  ✅ users table ready');
  await OrderModel.createTables();
  console.log('  ✅ orders table ready');
  console.log('  ✅ order_items table ready');
  console.log('  ✅ SQL indexes created\n');

  // Seed MongoDB products if none exist
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    console.log('🌱 Seeding sample products...');
    const sampleProducts = [
      { name: 'Wireless Headphones', description: 'Premium over-ear wireless headphones with ANC', price: 79.99, category: 'Electronics', stock: 50, imageUrl: 'https://picsum.photos/seed/headphones/400/300', tags: ['audio', 'wireless'] },
      { name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard with blue switches', price: 119.99, category: 'Electronics', stock: 30, imageUrl: 'https://picsum.photos/seed/keyboard/400/300', tags: ['computer', 'gaming'] },
      { name: 'Running Shoes', description: 'Lightweight running shoes with cushioned sole', price: 89.99, category: 'Footwear', stock: 100, imageUrl: 'https://picsum.photos/seed/shoes/400/300', tags: ['sports', 'running'] },
      { name: 'Yoga Mat', description: 'Non-slip eco-friendly yoga mat', price: 34.99, category: 'Sports', stock: 75, imageUrl: 'https://picsum.photos/seed/yoga/400/300', tags: ['fitness', 'yoga'] },
      { name: 'Coffee Maker', description: 'Programmable 12-cup coffee maker', price: 59.99, category: 'Kitchen', stock: 40, imageUrl: 'https://picsum.photos/seed/coffee/400/300', tags: ['kitchen', 'coffee'] },
      { name: 'Backpack', description: 'Waterproof laptop backpack 30L', price: 49.99, category: 'Bags', stock: 60, imageUrl: 'https://picsum.photos/seed/backpack/400/300', tags: ['travel', 'laptop'] },
      { name: 'Smart Watch', description: 'Fitness tracker with heart rate monitor', price: 149.99, category: 'Electronics', stock: 25, imageUrl: 'https://picsum.photos/seed/watch/400/300', tags: ['wearable', 'fitness'] },
      { name: 'Water Bottle', description: 'Insulated stainless steel water bottle 1L', price: 24.99, category: 'Sports', stock: 120, imageUrl: 'https://picsum.photos/seed/bottle/400/300', tags: ['hydration', 'outdoor'] },
      { name: 'Desk Lamp', description: 'LED desk lamp with adjustable brightness', price: 39.99, category: 'Home', stock: 55, imageUrl: 'https://picsum.photos/seed/lamp/400/300', tags: ['home', 'office'] },
      { name: 'Notebook Set', description: 'Set of 3 premium hardcover notebooks', price: 19.99, category: 'Stationery', stock: 200, imageUrl: 'https://picsum.photos/seed/notebook/400/300', tags: ['writing', 'office'] },
      { name: 'Sunglasses', description: 'UV400 polarized sunglasses', price: 44.99, category: 'Accessories', stock: 80, imageUrl: 'https://picsum.photos/seed/sunglasses/400/300', tags: ['fashion', 'outdoor'] },
      { name: 'Phone Stand', description: 'Adjustable aluminum phone and tablet stand', price: 15.99, category: 'Electronics', stock: 150, imageUrl: 'https://picsum.photos/seed/stand/400/300', tags: ['accessories', 'desk'] }
    ];

    await Product.insertMany(sampleProducts);
    console.log(`  ✅ Inserted ${sampleProducts.length} sample products\n`);
  } else {
    console.log(`ℹ️  MongoDB already has ${productCount} products, skipping seed\n`);
  }

  console.log('🎉 Database setup complete!');
  process.exit(0);
}

setup().catch((err) => {
  console.error('❌ Setup failed:', err);
  process.exit(1);
});
