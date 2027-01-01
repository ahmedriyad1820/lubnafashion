import crypto from 'crypto';
import Session from '../models/Session.js';
import { isMongoConnected } from '../config/db.js';

export const VISITOR_COOKIE_NAME = 'lubna_sid';
export const ADMIN_COOKIE_NAME = 'lubna_admin_session';

const VISITOR_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// L1 in-memory session store (also acts as seamless fallback when MongoDB is offline)
const memorySessions = new Map();

// Periodic cleanup of expired in-memory sessions
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [id, sess] of memorySessions.entries()) {
    if (sess.expiresAt && new Date(sess.expiresAt).getTime() <= now) {
      memorySessions.delete(id);
    }
  }
}, 5 * 60 * 1000);
if (cleanupTimer.unref) cleanupTimer.unref();

export function generateSessionId() {
  return crypto.randomBytes(24).toString('hex');
}

function getClientIp(req) {
  return (
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    req.ip ||
    ''
  );
}

/**
 * Retrieve a session by ID from memory or MongoDB.
 */
export async function getSessionById(sessionId) {
  if (!sessionId) return null;
  const now = Date.now();

  const cached = memorySessions.get(sessionId);
  if (cached) {
    if (new Date(cached.expiresAt).getTime() > now) {
      return cached;
    }
    memorySessions.delete(sessionId);
  }

  if (isMongoConnected) {
    try {
      const doc = await Session.findOne({
        sessionId,
        expiresAt: { $gt: new Date() },
      }).lean();
      if (doc) {
        memorySessions.set(sessionId, doc);
        return doc;
      }
    } catch (err) {
      console.warn('Session lookup warning:', err.message);
    }
  }

  return null;
}

/**
 * Create or update a session record in both memory and MongoDB (when connected).
 */
export async function saveSession(sessionObj) {
  memorySessions.set(sessionObj.sessionId, sessionObj);

  if (isMongoConnected) {
    try {
      await Session.findOneAndUpdate(
        { sessionId: sessionObj.sessionId },
        {
          $set: {
            type: sessionObj.type,
            userId: sessionObj.userId || null,
            data: sessionObj.data || {},
            ip: sessionObj.ip || '',
            userAgent: sessionObj.userAgent || '',
            lastActivityAt: sessionObj.lastActivityAt || new Date(),
            expiresAt: sessionObj.expiresAt,
          },
        },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.warn('Session persist warning:', err.message);
    }
  }

  return sessionObj;
}

/**
 * Destroy a session by ID from both memory and MongoDB.
 */
export async function destroySession(sessionId) {
  if (!sessionId) return;
  memorySessions.delete(sessionId);

  if (isMongoConnected) {
    try {
      await Session.deleteOne({ sessionId });
    } catch (err) {
      console.warn('Session destroy warning:', err.message);
    }
  }
}

/**
 * Destroy all sessions belonging to a specific admin userId.
 */
export async function destroyUserSessions(userId) {
  if (!userId) return;
  for (const [id, sess] of memorySessions.entries()) {
    if (String(sess.userId) === String(userId)) {
      memorySessions.delete(id);
    }
  }

  if (isMongoConnected) {
    try {
      await Session.deleteMany({ userId: String(userId), type: 'admin' });
    } catch (err) {
      console.warn('User sessions destroy warning:', err.message);
    }
  }
}

/**
 * Create an authenticated admin session and return the session record.
 */
export async function createAdminSession(user, req) {
  const sessionId = generateSessionId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_SESSION_TTL_MS);

  const sessionObj = {
    sessionId,
    type: 'admin',
    userId: String(user._id || user.id || user.username || 'admin'),
    data: {
      sub: String(user._id || user.id || user.username || 'admin'),
      username: user.username || 'admin',
      name: user.name || 'Admin',
      role: user.role || 'Super Admin',
    },
    ip: getClientIp(req),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
    lastActivityAt: now,
    expiresAt,
  };

  await saveSession(sessionObj);
  return sessionObj;
}

/**
 * Get active session stats for health/monitoring endpoint.
 */
export function getSessionStats() {
  let visitorCount = 0;
  let adminCount = 0;
  const now = Date.now();
  for (const sess of memorySessions.values()) {
    if (new Date(sess.expiresAt).getTime() <= now) continue;
    if (sess.type === 'admin') adminCount += 1;
    else visitorCount += 1;
  }
  return {
    activeInMemory: visitorCount + adminCount,
    visitorSessions: visitorCount,
    adminSessions: adminCount,
    storage: isMongoConnected ? 'mongodb+memory' : 'memory',
  };
}

/**
 * Storefront Visitor Session Middleware
 * Ensures every visitor gets a signed HttpOnly `lubna_sid` cookie and `req.session`.
 */
export async function visitorSessionMiddleware(req, res, next) {
  try {
    let sid = req.signedCookies?.[VISITOR_COOKIE_NAME];
    let session = sid ? await getSessionById(sid) : null;

    if (!session || session.type !== 'visitor') {
      sid = generateSessionId();
      const now = new Date();
      session = {
        sessionId: sid,
        type: 'visitor',
        userId: null,
        data: {
          cart: [],
          recentlyViewed: [],
          preferences: { currency: 'BDT' },
          visitCount: 1,
        },
        ip: getClientIp(req),
        userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
        lastActivityAt: now,
        expiresAt: new Date(now.getTime() + VISITOR_SESSION_TTL_MS),
      };
      // Store in memory immediately; persist to DB when explicitly mutated via /api/session
      memorySessions.set(sid, session);
      res.setSecureCookie(VISITOR_COOKIE_NAME, sid, {
        maxAge: VISITOR_SESSION_TTL_MS,
        httpOnly: true,
        sameSite: 'Lax',
        signed: true,
      });
    } else {
      session.lastActivityAt = new Date();
    }

    req.sessionId = sid;
    req.session = session;
    req.saveSession = async (nextData) => {
      session.data = { ...(session.data || {}), ...nextData };
      session.lastActivityAt = new Date();
      session.expiresAt = new Date(Date.now() + VISITOR_SESSION_TTL_MS);
      await saveSession(session);
      return session;
    };

    next();
  } catch (err) {
    console.warn('Visitor session middleware warning:', err.message);
    next();
  }
}
