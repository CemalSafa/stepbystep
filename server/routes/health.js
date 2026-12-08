import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

// GET /api/health - is the API running, and is it connected to MongoDB?
// The client calls it on start-up; it is also handy for checking a deployment.
router.get('/', (req, res) => {
  const connected = mongoose.connection.readyState === 1; // 1 = connected
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'degraded',
    database: connected ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

export default router;
