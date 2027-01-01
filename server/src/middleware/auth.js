import crypto from 'crypto';
import { ADMIN_COOKIE_NAME, getSessionById } from './session.js';

// Fallback random secret if JWT_SECRET is not provided in .env
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

function getSecret() {
  return process.env.JWT_SECRET || process.env.ADMIN_TOKEN_SECRET || FALLBACK_SECRET;
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64').toString('utf8');
}

export function signAdminToken(user, sessionId = null) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: String(user._id || user.id || user.username || 'admin'),
    username: user.username || 'admin',
    name: user.name || 'Admin',
    role: user.role || 'Super Admin',
    ...(sessionId ? { sid: sessionId } : {}),
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = crypto
    .createHmac('sha256', getSecret())
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSig] = parts;
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', getSecret()).update(signingInput).digest()
  );

  const a = Buffer.from(encodedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp < now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function requireAdmin(req, res, next) {
  // 1. Prefer HttpOnly signed admin session cookie
  const cookieSessionId = req.signedCookies?.[ADMIN_COOKIE_NAME];
  if (cookieSessionId) {
    const activeSession = await getSessionById(cookieSessionId);
    if (activeSession && activeSession.type === 'admin') {
      req.adminSessionId = activeSession.sessionId;
      req.adminUser = {
        ...activeSession.data,
        sid: activeSession.sessionId,
      };
      return next();
    }
  }

  // 2. Fallback to Authorization: Bearer <token>
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';

  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({
      success: false,
      message: 'Admin authentication required. Please sign in again.',
    });
  }

  // If token carries a session ID, verify the session was not logged out / revoked
  if (payload.sid) {
    const activeSession = await getSessionById(payload.sid);
    if (!activeSession || activeSession.type !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Admin session has expired or was logged out. Please sign in again.',
      });
    }
    req.adminSessionId = payload.sid;
  }

  req.adminUser = payload;
  next();
}
