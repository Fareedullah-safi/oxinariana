// Lib/mongoDB.js
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable in .env or .env.local",
  );
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development and serverless invocations in production.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    connection: null,
    promise: null,
  };
}

async function connectDB() {
  // If connection is already established and active (readyState === 1)
  if (cached.connection && mongoose.connection.readyState === 1) {
    return cached.connection;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Disables buffering so pages don't freeze when DB is unreachable
      serverSelectionTimeoutMS: 3000, // Timeout after 3 seconds instead of hanging for 30s
      connectTimeoutMS: 3000,
      socketTimeoutMS: 5000,
      maxPoolSize: 10, // Prevents shared hosting memory exhaustion
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        console.log("✅ [MongoDB] Connected successfully to Atlas cluster");
        return mongooseInstance;
      })
      .catch((error) => {
        console.error("❌ [MongoDB] Connection error:", error.message);
        cached.promise = null; // Reset promise so subsequent requests can retry
        throw error;
      });
  }

  try {
    cached.connection = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.connection = null;
    throw error;
  }

  return cached.connection;
}

export default connectDB;
