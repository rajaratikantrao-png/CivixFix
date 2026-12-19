import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import createHttpError from '../utils/createHttpError.js';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw createHttpError(
      500,
      'JWT_SECRET is not configured in environment variables.'
    );
  }
  return secret;
}

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw createHttpError(401, 'Not authorized. Missing bearer token.');
  }

  const token = authHeader.split(' ')[1]?.trim();
  if (!token) {
    throw createHttpError(401, 'Not authorized. Missing bearer token.');
  }
  const decoded = jwt.verify(token, getJwtSecret());

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    throw createHttpError(401, 'Not authorized. User account no longer exists.');
  }

  req.user = user;
  next();
});

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(createHttpError(401, 'Not authorized. Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        createHttpError(
          403,
          `Access denied. Required role: ${allowedRoles.join(' or ')}.`
        )
      );
    }

    next();
  };
}

export const requireAdmin = authorizeRoles('admin');
