import mongoose from 'mongoose';

export async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Please create .env.local — see the setup guide.');
  }

  // 1. If already connected, return the connection directly
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // 2. If currently connecting, wait for the existing promise to resolve
  if (mongoose.connection.readyState === 2 && (global as any)._mongoosePromise) {
    await (global as any)._mongoosePromise;
    return mongoose.connection;
  }

  // 3. Otherwise, create a new connection promise
  (global as any)._mongoosePromise = mongoose.connect(MONGODB_URI, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000, // Fail fast (5s) instead of hanging the function
  });

  try {
    await (global as any)._mongoosePromise;
  } catch (e) {
    (global as any)._mongoosePromise = null;
    throw e;
  }

  return mongoose.connection;
}
