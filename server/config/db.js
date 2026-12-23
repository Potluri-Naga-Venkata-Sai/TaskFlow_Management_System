import mongoose from 'mongoose';

const readyStateLabels = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDatabaseStatus() {
  return {
    state: readyStateLabels[mongoose.connection.readyState] || 'unknown',
    isConnected: mongoose.connection.readyState === 1,
  };
}

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri || !uri.trim()) {
    throw new Error(
      'MONGODB_URI is not defined. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error(`[MongoDB] Connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected from database');
  });

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[MongoDB] Connected to host: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
