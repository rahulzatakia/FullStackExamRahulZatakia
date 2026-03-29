const mongoose = require('mongoose');

async function connectMongoDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce_db';
  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = { connectMongoDB };
