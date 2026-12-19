import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import createHttpError from '../utils/createHttpError.js';
import toTrimmedString from '../utils/toTrimmedString.js';
import { getJwtSecret } from '../middleware/authMiddleware.js';

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};
  const trimmedName = toTrimmedString(name);
  const trimmedEmail = toTrimmedString(email);

  if (!trimmedName || !trimmedEmail || typeof password !== 'string' || !password) {
    throw createHttpError(400, 'Name, email, and password are required.');
  }

  if (password.length < 6) {
    throw createHttpError(400, 'Password must be at least 6 characters.');
  }

  const normalizedEmail = trimmedEmail.toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw createHttpError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: trimmedName,
    email: normalizedEmail,
    password,
    role: 'citizen',
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    token,
    user: formatUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  const trimmedEmail = toTrimmedString(email);

  if (!trimmedEmail || typeof password !== 'string' || !password) {
    throw createHttpError(400, 'Email and password are required.');
  }

  const normalizedEmail = trimmedEmail.toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+password'
  );

  if (!user || !(await user.matchPassword(password))) {
    throw createHttpError(401, 'Invalid email or password.');
  }

  const token = signToken(user);

  res.status(200).json({
    success: true,
    token,
    user: formatUser(user),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
});
