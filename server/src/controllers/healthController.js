import { getDatabaseStatus } from '../config/db.js';

export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'CivixFix API',
    database: getDatabaseStatus(),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}
