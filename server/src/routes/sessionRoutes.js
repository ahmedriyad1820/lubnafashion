import express from 'express';
import { noCache } from '../middleware/cache.js';
import {
  VISITOR_COOKIE_NAME,
  destroySession,
  generateSessionId,
  saveSession,
} from '../middleware/session.js';

const router = express.Router();

// All session endpoints are private and never cached
router.use(noCache);

// GET /api/session — returns current visitor session (cart, recently viewed, preferences)
router.get('/', (req, res) => {
  const session = req.session;
  if (!session) {
    return res.json({
      success: true,
      sessionId: null,
      data: { cart: [], recentlyViewed: [], preferences: { currency: 'BDT' } },
    });
  }

  return res.json({
    success: true,
    sessionId: req.sessionId,
    expiresAt: session.expiresAt,
    data: session.data || { cart: [], recentlyViewed: [], preferences: { currency: 'BDT' } },
  });
});

// PUT /api/session — sync visitor cart, recently viewed products, or preferences
router.put('/', async (req, res) => {
  try {
    const patch = {};

    if (Array.isArray(req.body.cart)) {
      patch.cart = req.body.cart.slice(0, 100);
    }
    if (Array.isArray(req.body.recentlyViewed)) {
      patch.recentlyViewed = req.body.recentlyViewed.slice(0, 30);
    }
    if (req.body.preferences && typeof req.body.preferences === 'object') {
      patch.preferences = {
        ...(req.session?.data?.preferences || {}),
        ...req.body.preferences,
      };
    }

    if (typeof req.saveSession === 'function') {
      const updated = await req.saveSession(patch);
      return res.json({
        success: true,
        sessionId: updated.sessionId,
        data: updated.data,
      });
    }

    return res.status(500).json({ success: false, message: 'Session not initialized' });
  } catch (error) {
    console.error('Session update error:', error);
    return res.status(500).json({ success: false, message: 'Could not update session' });
  }
});

// DELETE /api/session — clear visitor session & rotate cookie
router.delete('/', async (req, res) => {
  try {
    if (req.sessionId) {
      await destroySession(req.sessionId);
    }
    const nextSid = generateSessionId();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    await saveSession({
      sessionId: nextSid,
      type: 'visitor',
      userId: null,
      data: { cart: [], recentlyViewed: [], preferences: { currency: 'BDT' }, visitCount: 1 },
      ip: req.ip || '',
      userAgent: String(req.headers['user-agent'] || '').slice(0, 200),
      lastActivityAt: now,
      expiresAt,
    });

    res.setSecureCookie(VISITOR_COOKIE_NAME, nextSid, {
      maxAge: 30 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'Lax',
      signed: true,
    });

    return res.json({
      success: true,
      message: 'Session cleared',
      sessionId: nextSid,
    });
  } catch (error) {
    console.error('Session clear error:', error);
    return res.status(500).json({ success: false, message: 'Could not clear session' });
  }
});

export default router;
