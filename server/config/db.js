import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

const MAX_ATTEMPTS = 5;
const RETRY_DELAY_MS = 5000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Connects to MongoDB, retrying a few times (Atlas can be slow on first connect). */
export async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      logger.info('MongoDB connected');
      return;
    } catch (err) {
      logger.error(`MongoDB connection attempt ${attempt}/${MAX_ATTEMPTS} failed: ${err.message}`);
      if (attempt === MAX_ATTEMPTS) throw err;
      await wait(RETRY_DELAY_MS);
    }
  }
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
