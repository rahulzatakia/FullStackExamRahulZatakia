require('dotenv').config();
const app = require('./app');
const { connectMongoDB } = require('./config/mongodb');
const { testPGConnection } = require('./config/postgres');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to MongoDB
    await connectMongoDB();
    console.log('✅ MongoDB connected');

    // Test PostgreSQL connection
    await testPGConnection();
    console.log('✅ PostgreSQL connected');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
