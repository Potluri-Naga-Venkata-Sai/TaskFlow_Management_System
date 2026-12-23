import User from '../models/User.js';
import { verifyAuthToken } from '../utils/authUtils.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Requires a valid Bearer JWT and attaches the authenticated user to req.user.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    const err = new Error('Authentication required. Please sign in.');
    err.statusCode = 401;
    throw err;
  }

  const token = authHeader.slice(7).trim();
  const decoded = verifyAuthToken(token);
  if (!decoded?.sub) {
    const err = new Error('Session expired or invalid token. Please sign in again.');
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    const err = new Error('Account no longer exists. Please sign in again.');
    err.statusCode = 401;
    throw err;
  }

  req.user = user;
  next();
});

/**
 * Attaches req.user when a valid Bearer JWT is present, otherwise proceeds anonymously.
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice(7).trim();
  const decoded = verifyAuthToken(token);
  if (decoded?.sub) {
    const user = await User.findById(decoded.sub);
    if (user) {
      req.user = user;
    }
  }
  next();
});
