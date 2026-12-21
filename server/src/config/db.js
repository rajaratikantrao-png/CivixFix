import mongoose from 'mongoose';

const STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDatabaseStatus() {
  return STATE_LABELS[mongoose.connection.readyState] || 'disconnected';
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function verifyDatabaseConnection() {
  if (!isDatabaseConnected() || !mongoose.connection.db) {
    return false;
  }

  try {
    await mongoose.connection.db.admin().ping();
    return true;
  } catch {
    return false;
  }
}

export async function connectDB() {
  const uri = (process.env.MONGODB_URI || process.env.MONGO_URI)?.trim();

  if (!uri) {
    console.warn(
      '[DB] MONGODB_URI is not set. Server started without a database connection.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[DB] MongoDB connection error: ${error.message}`);
    return false;
  }
}
