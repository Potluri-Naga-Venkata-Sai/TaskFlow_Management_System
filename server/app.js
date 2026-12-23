import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import taskRoutes from './routes/taskRoutes.js';
import authRoutes from './routes/authRoutes.js';
import notFoundMiddleware from './middleware/notFoundMiddleware.js';
import errorMiddleware from './middleware/errorMiddleware.js';
import { connectDB, getDatabaseStatus } from './config/db.js';

const app = express();

// Reuse MongoDB Atlas connection across warm serverless invocations (Vercel Services).
// When already connected (e.g., server.js or Supertest/MongoMemoryServer), this is a no-op.
let cachedDbPromise = globalThis.__taskflowDbPromise || null;

async function ensureDatabaseConnected(req, res, next) {
  if (mongoose.connection.readyState === 1) {
    return next();
  }
  if (!process.env.MONGODB_URI) {
    return next();
  }
  try {
    if (!cachedDbPromise) {
      cachedDbPromise = connectDB(process.env.MONGODB_URI).catch((err) => {
        cachedDbPromise = null;
        globalThis.__taskflowDbPromise = null;
        throw err;
      });
      globalThis.__taskflowDbPromise = cachedDbPromise;
    }
    await cachedDbPromise;
    return next();
  } catch (err) {
    console.error('[Database] Lazy connection error:', err.message);
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please verify MONGODB_URI and Atlas Network Access.',
    });
  }
}

// Parse comma-separated allowed origins from CLIENT_URL (plus Vercel deployment origin if set)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.VERCEL_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
}
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
}

const isDevelopment = (process.env.NODE_ENV || 'development') !== 'production';
const localhostOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server, Postman, and curl requests with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // In local development, allow any localhost port (e.g., when Vite picks 5174-5176)
      if (isDevelopment && localhostOriginPattern.test(origin)) {
        return callback(null, true);
      }
      const err = new Error(`Origin ${origin} is not allowed by CORS policy`);
      err.statusCode = 403;
      return callback(err);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '500kb' }));
app.use(express.urlencoded({ extended: false, limit: '500kb' }));
app.use('/api', ensureDatabaseConnected);

app.get('/api/health', (_req, res) => {
  const db = getDatabaseStatus();
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'TaskFlow API',
    database: db,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
