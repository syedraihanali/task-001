import mongoose from "mongoose";

/**
 * Mongoose maintains a single connection per process. In development Next.js
 * clears module state on hot reload, which would otherwise open a new
 * connection on every change. We cache the connection (and the in-flight
 * connect promise) on `globalThis` to survive reloads.
 */
type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as unknown as {
  mongoose?: MongooseCache;
};

const cached: MongooseCache =
  globalForMongoose.mongoose ?? (globalForMongoose.mongoose = { conn: null, promise: null });

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    // Read the URI lazily, at first connection, so importing this module never
    // throws. `next build` evaluates the module graph without a database, and
    // only needs the URI at runtime (provided by the environment / Compose).
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not defined in the environment");
    }
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
