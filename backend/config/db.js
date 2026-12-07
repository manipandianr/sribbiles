const dns = require('dns');
const mongoose = require('mongoose');

// Use public DNS for mongodb+srv:// SRV lookups on Windows networks where local DNS refuses SRV queries
dns.setServers(['8.8.8.8', '1.1.1.1']);

/**
 * Connects to MongoDB using MONGODB_URI.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/scribbiles';
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
