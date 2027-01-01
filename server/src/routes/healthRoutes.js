import express from 'express';
import mongoose from 'mongoose';
import { isMongoConnected } from '../config/db.js';
import { cacheStore, noCache } from '../middleware/cache.js';
import { getSessionStats } from '../middleware/session.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();
router.use(noCache);

router.get('/', (req, res) => {
  const mongoState = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  const stateLabels = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting',
  };

  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    backend: 'Express.js',
    database: {
      type: 'MongoDB',
      connected: isMongoConnected && mongoState === 1,
      state: stateLabels[mongoState] || 'Unknown',
      host: mongoose.connection.host || null,
      name: mongoose.connection.name || null,
    },
    cache: cacheStore.getStats(),
    sessions: getSessionStats(),
    clientOrigin: req.headers.origin || null,
  });
});

// POST /api/health/cache/clear — Admin-only manual cache flush
router.post('/cache/clear', requireAdmin, (req, res) => {
  const cleared = cacheStore.clearAll();
  return res.json({
    success: true,
    message: `Cleared ${cleared} cached responses`,
    cache: cacheStore.getStats(),
  });
});

export default router;
