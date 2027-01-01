import express from 'express';
import crypto from 'crypto';
import AdminUser from '../models/AdminUser.js';
import { isMongoConnected } from '../config/db.js';
import { signAdminToken, verifyAdminToken, requireAdmin } from '../middleware/auth.js';
import {
  ADMIN_COOKIE_NAME,
  createAdminSession,
  destroySession,
  destroyUserSessions,
} from '../middleware/session.js';
import { noCache } from '../middleware/cache.js';

const router = express.Router();
router.use(noCache);

const ADMIN_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function setAdminSessionCookie(res, sessionId) {
  res.setSecureCookie(ADMIN_COOKIE_NAME, sessionId, {
    maxAge: ADMIN_COOKIE_MAX_AGE_MS,
    httpOnly: true,
    sameSite: 'Lax',
    signed: true,
  });
}

// In-memory fallback store if MongoDB is offline (starts empty — zero default passwords!)
let inMemoryAdmins = [];

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function sanitizeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.passwordHash;
  return obj;
}

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,24}$/;

// GET /api/auth/status — tells frontend whether first-time admin setup is still required
router.get('/status', async (req, res) => {
  try {
    let count = 0;
    if (isMongoConnected) {
      count = await AdminUser.countDocuments();
    } else {
      count = inMemoryAdmins.length;
    }

    return res.json({
      success: true,
      setupRequired: count === 0,
    });
  } catch (error) {
    console.error('Auth status error:', error);
    return res.status(500).json({ success: false, message: 'Could not verify setup status' });
  }
});

// POST /api/auth/setup — ONE-TIME ONLY Super Admin creation when zero admins exist
router.post('/setup', async (req, res) => {
  try {
    const existingCount = isMongoConnected
      ? await AdminUser.countDocuments()
      : inMemoryAdmins.length;

    if (existingCount > 0) {
      return res.status(403).json({
        success: false,
        message: 'Initial admin setup has already been completed. Please sign in.',
      });
    }

    const name = String(req.body.name || 'Super Admin').trim();
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const email = String(req.body.email || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: 'Full name must be at least 2 characters' });
    }
    if (!USERNAME_REGEX.test(username)) {
      return res.status(400).json({
        success: false,
        message: 'User ID must be 3–24 characters (letters, numbers, ., _, -)',
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    const passwordHash = hashPassword(password);

    if (isMongoConnected) {
      const created = await AdminUser.create({
        name,
        username,
        passwordHash,
        email,
        role: 'Super Admin',
        status: 'Active',
        isPrimary: true,
      });
      const safeUser = sanitizeUser(created);
      const adminSession = await createAdminSession(safeUser, req);
      setAdminSessionCookie(res, adminSession.sessionId);
      const token = signAdminToken(safeUser, adminSession.sessionId);
      return res.status(201).json({
        success: true,
        message: 'Super Admin account created successfully',
        token,
        user: safeUser,
      });
    }

    const createdMem = {
      _id: `adm-${Date.now()}`,
      name,
      username,
      passwordHash,
      email,
      role: 'Super Admin',
      status: 'Active',
      isPrimary: true,
      createdAt: new Date().toISOString(),
    };
    inMemoryAdmins.push(createdMem);

    const safeMemUser = sanitizeUser(createdMem);
    const adminSession = await createAdminSession(safeMemUser, req);
    setAdminSessionCookie(res, adminSession.sessionId);
    const token = signAdminToken(safeMemUser, adminSession.sessionId);
    return res.status(201).json({
      success: true,
      message: 'Super Admin account created successfully',
      token,
      user: safeMemUser,
    });
  } catch (error) {
    console.error('Admin setup error:', error);
    return res.status(400).json({ success: false, message: error.message || 'Setup failed' });
  }
});

// POST /api/auth/login — Verify credentials against salted scrypt hash
router.post('/login', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'User ID and password are required' });
    }

    let admin = null;
    if (isMongoConnected) {
      const count = await AdminUser.countDocuments();
      if (count === 0) {
        return res.status(403).json({
          success: false,
          setupRequired: true,
          message: 'No admin account exists yet. Complete first-time setup.',
        });
      }
      admin = await AdminUser.findOne({ username });
    } else {
      if (inMemoryAdmins.length === 0) {
        return res.status(403).json({
          success: false,
          setupRequired: true,
          message: 'No admin account exists yet. Complete first-time setup.',
        });
      }
      admin = inMemoryAdmins.find((u) => u.username === username) || null;
    }

    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      return res.status(401).json({ success: false, message: 'Invalid User ID or password' });
    }

    if (admin.status === 'Inactive') {
      return res.status(403).json({ success: false, message: 'This admin account is inactive' });
    }

    const safeUser = sanitizeUser(admin);
    const adminSession = await createAdminSession(safeUser, req);
    setAdminSessionCookie(res, adminSession.sessionId);
    const token = signAdminToken(safeUser, adminSession.sessionId);
    return res.json({
      success: true,
      message: 'Authenticated successfully',
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ success: false, message: 'Authentication error' });
  }
});

// POST /api/auth/logout — Revoke current admin session & clear HttpOnly cookie
router.post('/logout', async (req, res) => {
  try {
    const cookieSid = req.signedCookies?.[ADMIN_COOKIE_NAME];
    if (cookieSid) {
      await destroySession(cookieSid);
    }
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match) {
      const payload = verifyAdminToken(match[1].trim());
      if (payload?.sid) {
        await destroySession(payload.sid);
      }
    }
    res.clearSecureCookie(ADMIN_COOKIE_NAME);
    return res.json({
      success: true,
      message: 'Logged out and session revoked',
    });
  } catch (error) {
    console.error('Admin logout error:', error);
    return res.status(500).json({ success: false, message: 'Logout error' });
  }
});

// POST /api/auth/logout-all — Revoke all active sessions for this admin
router.post('/logout-all', requireAdmin, async (req, res) => {
  try {
    await destroyUserSessions(req.adminUser?.sub);
    res.clearSecureCookie(ADMIN_COOKIE_NAME);
    return res.json({
      success: true,
      message: 'All admin sessions revoked',
    });
  } catch (error) {
    console.error('Admin logout-all error:', error);
    return res.status(500).json({ success: false, message: 'Could not revoke sessions' });
  }
});

// GET /api/auth/me — Verify active admin session cookie or token
router.get('/me', requireAdmin, (req, res) => {
  return res.json({
    success: true,
    user: req.adminUser,
  });
});

export default router;
