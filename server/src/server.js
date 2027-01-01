import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import productRoutes from './routes/productRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import authRoutes from './routes/authRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import {
  securityHeaders,
  buildCorsOptions,
  createRateLimiter,
  sanitizeRequest,
} from './middleware/security.js';
import { cookieMiddleware } from './middleware/cookies.js';
import { visitorSessionMiddleware } from './middleware/session.js';

// Load environment variables (works whether launched from root or /server)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Disable Express server fingerprint header
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Core Security, Cookie & Session Middleware
app.use(securityHeaders);
app.use(cors(buildCorsOptions()));
app.use(cookieMiddleware);
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(sanitizeRequest);
app.use(visitorSessionMiddleware);
app.use(morgan('dev'));

// Rate Limiters (General API + stricter order creation guard)
const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests. Please wait a moment and try again.',
});
const orderWriteLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many order submissions from this IP. Please try again later.',
});
const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
});

app.use('/api', apiRateLimiter);
app.post('/api/orders', orderWriteLimiter);
app.post('/api/auth/login', authRateLimiter);
app.post('/api/auth/setup', authRateLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/categories', categoryRoutes);

// Serve built React frontend (client/dist) when available (for single-project VPS / aaPanel deploy)
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const clientIndexHtml = path.join(clientDistPath, 'index.html');

if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistPath, { maxAge: '7d' }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(clientIndexHtml);
  });
} else {
  // Root greeting when running API-only without client/dist
  app.get('/', (req, res) => {
    res.json({
      message: 'Welcome to Lubna E-Commerce API',
      endpoints: {
        health: '/api/health',
        session: '/api/session',
        products: '/api/products',
        orders: '/api/orders',
        media: '/api/media',
        categories: '/api/categories',
      },
    });
  });
}

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global Safe Error Handler (prevents stack trace & internal detail leaks)
app.use((err, req, res, next) => {
  if (err?.message?.startsWith('CORS policy')) {
    return res.status(403).json({ success: false, message: 'Origin not allowed by CORS policy' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Request payload too large' });
  }
  console.error('Unhandled server error:', err?.message || err);
  res.status(err?.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : (err?.message || 'Internal server error'),
  });
});

// Start Server and connect DB
const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  app.listen(PORT, () => {
    console.log(`\x1b[36m🚀 Lubna Server running on http://localhost:${PORT}\x1b[0m`);
    console.log(`\x1b[90m👉 Health API: http://localhost:${PORT}/api/health\x1b[0m`);
    console.log(`\x1b[90m👉 Products API: http://localhost:${PORT}/api/products\x1b[0m`);
  });
};

startServer();
