// Security Middleware Suite for Lubna E-Commerce Express API
// Protects against: Clickjacking, MIME sniffing, XSS, NoSQL Injection,
// Prototype Pollution, HTTP Parameter Pollution (HPP), ReDoS, and Rate/Brute-Force Attacks.

/**
 * Escape special regex characters to prevent Regular Expression Denial of Service (ReDoS)
 */
export function escapeRegex(input = '') {
  return String(input).slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Security HTTP Headers (Helmet-equivalent)
 */
export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (req.path.startsWith('/api')) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  } else {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https: http:; connect-src 'self' https: http:; frame-ancestors 'none'"
    );
  }
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

/**
 * Strict CORS Configuration Factory
 */
export function buildCorsOptions() {
  const envOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const allowedOrigins = new Set([
    ...envOrigins,
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
  ]);

  return {
    origin(origin, callback) {
      // Allow same-origin / server-to-server / curl requests without Origin header
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error(`CORS policy blocked origin: ${origin}`), false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 86400,
  };
}

/**
 * In-memory Sliding Window Rate Limiter Factory (DDoS & Brute-Force Protection)
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 250,
  message = 'Too many requests from this IP. Please try again later.',
} = {}) {
  const hits = new Map();

  // Periodic cleanup to avoid memory growth
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (cleanupInterval.unref) cleanupInterval.unref();

  return (req, res, next) => {
    const ip =
      (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
      req.socket?.remoteAddress ||
      req.ip ||
      'unknown';

    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(ip, entry);
    } else {
      entry.count += 1;
    }

    const remaining = Math.max(0, max - entry.count);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        success: false,
        message,
        retryAfterSeconds: retryAfter,
      });
    }

    next();
  };
}

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Strip XSS payloads from strings while preserving valid data:image/* base64 uploads
 */
function sanitizeStringValue(str) {
  if (typeof str !== 'string') return str;
  // Preserve legitimate uploaded base64 images
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(str)) {
    return str;
  }
  return str
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/<\s*iframe[^>]*>[\s\S]*?<\s*\/\s*iframe\s*>/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/\bon\w+\s*=\s*(['"]).*?\1/gi, '');
}

/**
 * Recursively sanitize objects against NoSQL Operator Injection ($...),
 * Prototype Pollution (__proto__, constructor, prototype), and XSS payloads.
 */
function deepSanitize(value, depth = 0) {
  if (depth > 12 || value === null || value === undefined) return value;

  if (typeof value === 'string') {
    return sanitizeStringValue(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => deepSanitize(item, depth + 1));
  }

  if (typeof value === 'object') {
    const clean = {};
    for (const [rawKey, val] of Object.entries(value)) {
      if (DANGEROUS_KEYS.has(rawKey)) continue;
      if (rawKey.startsWith('$') || rawKey.includes('.')) continue;
      clean[rawKey] = deepSanitize(val, depth + 1);
    }
    return clean;
  }

  return value;
}

/**
 * Request Sanitization & HTTP Parameter Pollution (HPP) Protection
 */
export function sanitizeRequest(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = deepSanitize(req.body);
  }

  if (req.query && typeof req.query === 'object') {
    const safeQuery = {};
    for (const [key, val] of Object.entries(req.query)) {
      if (DANGEROUS_KEYS.has(key) || key.startsWith('$') || key.includes('.')) continue;
      // HPP guard: collapse repeated query parameters to a single scalar
      const scalar = Array.isArray(val) ? val[0] : val;
      safeQuery[key] = typeof scalar === 'string' ? sanitizeStringValue(scalar) : scalar;
    }
    req.query = safeQuery;
  }

  if (req.params && typeof req.params === 'object') {
    for (const [key, val] of Object.entries(req.params)) {
      if (typeof val === 'string') {
        req.params[key] = sanitizeStringValue(val);
      }
    }
  }

  next();
}
