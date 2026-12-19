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

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    console.warn(
      '[DB] MONGODB_URI is not set in server/.env. Server started without a database connection.'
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
