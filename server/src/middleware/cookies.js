import crypto from 'crypto';

// Fallback secret if COOKIE_SECRET / SESSION_SECRET / JWT_SECRET are not set in .env
const FALLBACK_COOKIE_SECRET = crypto.randomBytes(32).toString('hex');

function getCookieSecret() {
  return (
    process.env.COOKIE_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.JWT_SECRET ||
    FALLBACK_COOKIE_SECRET
  );
}

/**
 * Sign a cookie value with HMAC-SHA256: `s:<value>.<base64url-sig>`
 */
export function signCookieValue(value) {
  const str = String(value);
  const sig = crypto
    .createHmac('sha256', getCookieSecret())
    .update(str)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `s:${str}.${sig}`;
}

/**
 * Verify and unsign a signed cookie value using timing-safe comparison.
 * Returns the original string value or null if tampered/invalid.
 */
export function unsignCookieValue(signedVal) {
  if (!signedVal || typeof signedVal !== 'string' || !signedVal.startsWith('s:')) {
    return null;
  }
  const body = signedVal.slice(2);
  const dotIdx = body.lastIndexOf('.');
  if (dotIdx === -1) return null;

  const rawValue = body.slice(0, dotIdx);
  const providedSig = body.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', getCookieSecret())
    .update(rawValue)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return rawValue;
}

/**
 * Parse raw Cookie header into key-value map.
 */
export function parseCookieHeader(header = '') {
  const cookies = {};
  if (!header || typeof header !== 'string') return cookies;

  const pairs = header.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    let val = pair.slice(eqIdx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.slice(1, -1);
    }
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

/**
 * Build default cookie options suitable for both local dev and HTTPS production.
 */
export function getCookieOptions(overrides = {}) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isProd,
    path: '/',
    ...overrides,
  };
}

/**
 * Express middleware that populates `req.cookies` and `req.signedCookies`,
 * and attaches `res.setSecureCookie` and `res.clearSecureCookie` helpers.
 */
export function cookieMiddleware(req, res, next) {
  const raw = parseCookieHeader(req.headers.cookie || '');
  const cookies = {};
  const signedCookies = {};

  for (const [key, val] of Object.entries(raw)) {
    if (val.startsWith('s:')) {
      const unsigned = unsignCookieValue(val);
      if (unsigned !== null) {
        signedCookies[key] = unsigned;
      }
    } else {
      cookies[key] = val;
    }
  }

  req.cookies = cookies;
  req.signedCookies = signedCookies;

  res.setSecureCookie = (name, value, options = {}) => {
    const { signed = true, ...rest } = options;
    const opts = getCookieOptions(rest);
    const finalVal = signed ? signCookieValue(value) : String(value);
    res.cookie(name, finalVal, opts);
  };

  res.clearSecureCookie = (name, options = {}) => {
    const opts = getCookieOptions(options);
    delete opts.maxAge;
    delete opts.expires;
    res.clearCookie(name, opts);
  };

  next();
}
