import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const connectDB = async () => {
  const primaryUri = process.env.MONGODB_URI;
  const localUri = 'mongodb://127.0.0.1:27017/eduai';
  const isProd = process.env.NODE_ENV === 'production';

  if (primaryUri) {
    try {
      console.log('Attempting connection to primary MongoDB...');
      const conn = await mongoose.connect(primaryUri, { serverSelectionTimeoutMS: 15000 });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error: any) {
      console.error(`Primary MongoDB connection failed (${error.message}).`);
      if (isProd) {
        console.error('Check MONGODB_URI and MongoDB Atlas Network Access (allow 0.0.0.0/0 for Render).');
        return;
      }
      console.warn('Falling back to local MongoDB instance for development...');
    }
  } else if (isProd) {
    console.error('MONGODB_URI is not set in production environment!');
    return;
  }

  try {
    const conn = await mongoose.connect(localUri, { serverSelectionTimeoutMS: 5000 });
    console.log(`Local MongoDB Connected: ${conn.connection.host}`);
  } catch (localError: any) {
    console.error(`Error connecting to MongoDB:`, localError);
  }
};
