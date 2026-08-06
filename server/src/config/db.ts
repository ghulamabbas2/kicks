// MongoDB connection via Mongoose.
//
// A single cached connection is opened once and reused across the whole app.
// The in-flight promise is cached too, so concurrent callers (and hot-reloads
// in dev) share one connection attempt instead of opening duplicates. See
// docs/database.md.
import mongoose from 'mongoose';

import { env } from './env.js';

interface ConnectionCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Persist the cache on `globalThis` so `tsx watch` reloads reuse it instead of
// leaking a new connection on every file change.
const globalForMongoose = globalThis as typeof globalThis & {
  __mongooseCache?: ConnectionCache;
};

const cache: ConnectionCache = globalForMongoose.__mongooseCache ?? {
  conn: null,
  promise: null,
};
globalForMongoose.__mongooseCache = cache;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn) {
    return cache.conn;
  }

  if (!cache.promise) {
    // Reject fast instead of buffering commands forever when Mongo is down.
    mongoose.set('strictQuery', true);
    cache.promise = mongoose.connect(env.mongodbUri).then((m) => m);
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}

export async function disconnectFromDatabase(): Promise<void> {
  if (cache.conn) {
    await cache.conn.disconnect();
    cache.conn = null;
    cache.promise = null;
  }
}
