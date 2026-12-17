import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGODB_URI, with optional fallback to
 * mongodb-memory-server when USE_MEMORY_DB=true or 'auto' in local dev.
 */
export async function connectDB() {
  const isProd = process.env.NODE_ENV === 'production';
  const uri = process.env.MONGODB_URI || (isProd ? '' : 'mongodb://127.0.0.1:27017/agritech');
  const mode = process.env.USE_MEMORY_DB || 'auto';

  if (mode === 'true' && !isProd) {
    return startMemoryMongo();
  }

  if (isProd && !uri) {
    throw new Error('MONGODB_URI environment variable must be set in production');
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return mongoose.connection;
  } catch (err) {
    if (mode === 'auto' && !isProd) {
      console.warn('Local MongoDB unreachable; starting in-memory MongoDB for dev...');
      return startMemoryMongo();
    }
    throw err;
  }
}

async function startMemoryMongo() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`In-memory MongoDB connected: ${memUri}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
