import express from 'express';
import mongoose from 'mongoose';
import { isMongoConnected } from '../config/db.js';

const router = express.Router();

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
    clientOrigin: req.headers.origin || null,
  });
});

export default router;
