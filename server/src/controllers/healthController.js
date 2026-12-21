import {
  getDatabaseStatus,
  verifyDatabaseConnection,
} from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getHealth = asyncHandler(async (req, res) => {
  const dbReady = await verifyDatabaseConnection();
  const database = dbReady ? 'connected' : getDatabaseStatus();

  if (!dbReady) {
    return res.status(503).json({
      success: false,
      message: 'CiviXFix API is degraded: database is not connected',
      status: 'unhealthy',
      service: 'CiviXFix API',
      database,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  }

  res.status(200).json({
    success: true,
    message: 'CiviXFix API is healthy',
    status: 'ok',
    service: 'CiviXFix API',
    database: 'connected',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
