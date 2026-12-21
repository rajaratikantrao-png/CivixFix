import { isDatabaseConnected } from '../config/db.js';
import createHttpError from '../utils/createHttpError.js';

export function requireDatabase(req, res, next) {
  if (!isDatabaseConnected()) {
    return next(
      createHttpError(
        503,
        'Database is not connected. Configure MONGODB_URI in server/.env.'
      )
    );
  }
  next();
}
