import 'dotenv/config';
import app from '../server/app.js';
import { connectDB } from '../server/config/db.js';
import mongoose from 'mongoose';

// Reuse MongoDB Atlas connection across warm Vercel serverless invocations
let connectionPromise = globalThis.__taskflowDbPromise || null;

async function ensureDatabaseConnected() {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  if (!connectionPromise) {
    connectionPromise = connectDB(process.env.MONGODB_URI).catch((err) => {
      connectionPromise = null;
      globalThis.__taskflowDbPromise = null;
      throw err;
    });
    globalThis.__taskflowDbPromise = connectionPromise;
  }
  await connectionPromise;
}

export default async function handler(req, res) {
  try {
    await ensureDatabaseConnected();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API] Database connection failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Database connection is unavailable. Verify MONGODB_URI in Vercel environment variables.',
    });
  }
}
