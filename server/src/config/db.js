import mongoose from 'mongoose';

export let isMongoConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lubna_ecomm';
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    
    isMongoConnected = true;
    console.log(`\x1b[32m✔ MongoDB Connected: ${conn.connection.host} (${conn.connection.name})\x1b[0m`);
    return conn;
  } catch (error) {
    isMongoConnected = false;
    console.warn(`\x1b[33m⚠ Warning: MongoDB connection failed (${error.message}).\x1b[0m`);
    console.warn(`\x1b[33m  The server will remain operational and serve fallback data.\x1b[0m`);
    console.warn(`\x1b[36m  Tip: Start your local MongoDB server (mongod) or update MONGODB_URI in server/.env with your MongoDB Atlas URI.\x1b[0m`);
    return null;
  }
};

mongoose.connection.on('disconnected', () => {
  isMongoConnected = false;
  console.log('\x1b[33mMongoDB connection lost.\x1b[0m');
});

mongoose.connection.on('reconnected', () => {
  isMongoConnected = true;
  console.log('\x1b[32mMongoDB reconnected.\x1b[0m');
});
