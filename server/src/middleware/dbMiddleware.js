import mongoose from 'mongoose';
import createHttpError from '../utils/createHttpError.js';

export function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(
      createHttpError(
        503,
        'Database is not connected. Configure MONGODB_URI in server/.env.'
      )
    );
  }
  next();
}
