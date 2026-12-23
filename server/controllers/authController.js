import User from '../models/User.js';
import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import crypto from 'node:crypto';
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
  generateResetCode,
  verifyResetCode,
} from '../utils/authUtils.js';

const RESET_CODE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

/**
 * @desc    Register a new user in MongoDB
 * @route   POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, roleTitle } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw createHttpError(400, 'Full name must be at least 2 characters long.');
  }

  if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
    throw createHttpError(400, 'Please enter a valid email address.');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    throw createHttpError(400, 'Password must be at least 6 characters long.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw createHttpError(409, 'An account with this email already exists. Please sign in.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    roleTitle: typeof roleTitle === 'string' && roleTitle.trim() ? roleTitle.trim() : 'Workspace Member',
  });

  const token = signAuthToken({ sub: String(user._id), email: user.email });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

const GUEST_EMAIL = 'guest@taskflow.demo';

function offsetDateUTC(daysFromToday) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date;
}

/**
 * @desc    Instant demo access using a dedicated MongoDB guest account
 * @route   POST /api/auth/guest
 */
export const guestLogin = asyncHandler(async (_req, res) => {
  let user = await User.findOne({ email: GUEST_EMAIL });

  if (!user) {
    const randomPassword = crypto.randomBytes(24).toString('hex');
    user = await User.create({
      name: 'Guest Recruiter',
      email: GUEST_EMAIL,
      passwordHash: hashPassword(randomPassword),
      roleTitle: 'Demo Reviewer',
    });
  }

  // Seed clearly labeled sample tasks once so recruiters see a lively dashboard immediately
  const existingTaskCount = await Task.countDocuments({ owner: user._id });
  if (existingTaskCount === 0) {
    await Task.insertMany([
      {
        title: 'Review REST API architecture & indexes',
        description: '[Mock Data] Explore Express MVC controllers, MongoDB $facet aggregation, and error middleware.',
        priority: 'High',
        status: 'In Progress',
        dueDate: offsetDateUTC(1),
        owner: user._id,
      },
      {
        title: 'Verify overdue alert calculation',
        description: '[Mock Data] Check the live notification bell icon for overdue and upcoming deadlines.',
        priority: 'High',
        status: 'Pending',
        dueDate: offsetDateUTC(-2),
        owner: user._id,
      },
      {
        title: 'Test Light & Dark modes with live backdrop',
        description: '[Mock Data] Use the Light/Dark toggle in the top navbar to preview both themes.',
        priority: 'Medium',
        status: 'Completed',
        dueDate: offsetDateUTC(-1),
        owner: user._id,
      },
      {
        title: 'Try TaskFlow Bot auto-create command',
        description: '[Mock Data] Open the floating bot and type "create a task automatically".',
        priority: 'Medium',
        status: 'In Progress',
        dueDate: offsetDateUTC(2),
        owner: user._id,
      },
      {
        title: 'Inspect search, filtering & pagination',
        description: '[Mock Data] Filter All Tasks by status, priority, or keyword search.',
        priority: 'Low',
        status: 'Pending',
        dueDate: offsetDateUTC(5),
        owner: user._id,
      },
      {
        title: 'Check automated Vitest & Supertest coverage',
        description: '[Mock Data] Review server/tests/taskApi.test.js for CRUD, stats, and auth tests.',
        priority: 'Low',
        status: 'Completed',
        dueDate: offsetDateUTC(0),
        owner: user._id,
      },
    ]);
  }

  const token = signAuthToken({ sub: String(user._id), email: user.email, isGuest: true });

  res.status(200).json({
    success: true,
    message: 'Signed in as Guest Recruiter',
    data: {
      token,
      user: {
        ...user.toSafeObject(),
        isGuest: true,
      },
    },
  });
});

/**
 * @desc    Login existing user
 * @route   POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
    throw createHttpError(400, 'Please enter a valid email address.');
  }

  if (!password || typeof password !== 'string') {
    throw createHttpError(400, 'Password is required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw createHttpError(401, 'Invalid email or password.');
  }

  const token = signAuthToken({ sub: String(user._id), email: user.email });

  res.status(200).json({
    success: true,
    message: 'Signed in successfully',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user.toSafeObject(),
  });
});

/**
 * @desc    Update current user's profile (name, roleTitle, avatarUrl) in MongoDB
 * @route   PUT /api/auth/profile
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, roleTitle, avatarUrl } = req.body || {};
  const updates = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      throw createHttpError(400, 'Display name must be at least 2 characters long.');
    }
    updates.name = name.trim().slice(0, 60);
  }

  if (roleTitle !== undefined) {
    if (typeof roleTitle !== 'string') {
      throw createHttpError(400, 'Role title must be a string.');
    }
    updates.roleTitle = roleTitle.trim().slice(0, 60) || 'Workspace Member';
  }

  if (avatarUrl !== undefined) {
    if (typeof avatarUrl !== 'string') {
      throw createHttpError(400, 'Avatar URL must be a string.');
    }
    if (avatarUrl && !avatarUrl.startsWith('data:image/') && !avatarUrl.startsWith('https://')) {
      throw createHttpError(400, 'Avatar must be a valid image data URL or HTTPS link.');
    }
    if (avatarUrl.length > 350000) {
      throw createHttpError(400, 'Avatar image is too large. Please choose a smaller image.');
    }
    updates.avatarUrl = avatarUrl;
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'Provide at least one profile field to update.');
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: user.toSafeObject(),
  });
});

/**
 * @desc    Generate a 6-digit password reset code stored hashed in MongoDB
 * @route   POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body || {};

  if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
    throw createHttpError(400, 'Please enter a valid email address.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+resetCodeHash +resetCodeExpiresAt'
  );

  if (!user) {
    throw createHttpError(404, 'No account found with that email address.');
  }

  const { code, hash } = generateResetCode();
  user.resetCodeHash = hash;
  user.resetCodeExpiresAt = new Date(Date.now() + RESET_CODE_TTL_MS);
  await user.save({ validateBeforeSave: false });

  const isProduction = process.env.NODE_ENV === 'production';

  res.status(200).json({
    success: true,
    message: isProduction
      ? 'A password reset code has been issued.'
      : 'Reset code generated (local dev mode — no SMTP server configured).',
    data: {
      expiresInMinutes: 15,
      // Returned only outside production so the full forgot-password flow can be verified without SMTP
      ...(isProduction ? {} : { devResetCode: code }),
    },
  });
});

/**
 * @desc    Verify reset code and set a new password in MongoDB
 * @route   POST /api/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, resetCode, newPassword } = req.body || {};

  if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
    throw createHttpError(400, 'Please enter a valid email address.');
  }

  if (!resetCode || typeof resetCode !== 'string' || !/^\d{6}$/.test(resetCode.trim())) {
    throw createHttpError(400, 'Please enter the 6-digit reset code.');
  }

  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    throw createHttpError(400, 'New password must be at least 6 characters long.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordHash +resetCodeHash +resetCodeExpiresAt'
  );

  if (!user || !user.resetCodeHash || !user.resetCodeExpiresAt) {
    throw createHttpError(400, 'No active reset request found for this email. Please request a new code.');
  }

  if (user.resetCodeExpiresAt.getTime() < Date.now()) {
    user.resetCodeHash = null;
    user.resetCodeExpiresAt = null;
    await user.save({ validateBeforeSave: false });
    throw createHttpError(400, 'Reset code has expired. Please request a new one.');
  }

  if (!verifyResetCode(resetCode.trim(), user.resetCodeHash)) {
    throw createHttpError(400, 'Invalid reset code. Please check and try again.');
  }

  user.passwordHash = hashPassword(newPassword);
  user.resetCodeHash = null;
  user.resetCodeExpiresAt = null;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now sign in.',
  });
});
