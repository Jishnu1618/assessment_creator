import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const connectDB = async () => {
  const primaryUri = process.env.MONGODB_URI;
  const localUri = 'mongodb://127.0.0.1:27017/eduai';

  if (primaryUri) {
    try {
      console.log('Attempting connection to primary MongoDB...');
      const conn = await mongoose.connect(primaryUri, { serverSelectionTimeoutMS: 4000 });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error: any) {
      console.warn(`Primary MongoDB connection failed (${error.message}). Falling back to local MongoDB container...`);
    }
  }

  try {
    const conn = await mongoose.connect(localUri);
    console.log(`Local MongoDB Connected: ${conn.connection.host}`);
  } catch (localError: any) {
    console.error(`Error connecting to MongoDB:`, localError);
  }
};
