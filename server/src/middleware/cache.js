import crypto from 'crypto';

/**
 * In-Memory LRU + TTL Response Cache with ETag / 304 Not Modified support
 * and namespace-based automatic invalidation on mutations.
 */
class ResponseCacheStore {
  constructor({ maxEntries = 200 } = {}) {
    this.maxEntries = maxEntries;
    this.store = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      invalidations: 0,
    };

    // Periodic eviction of expired entries
    const timer = setInterval(() => this.pruneExpired(), 60 * 1000);
    if (timer.unref) timer.unref();
  }

  pruneExpired() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now >= entry.expiresAt) {
        this.store.delete(key);
      }
    }
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this.stats.misses += 1;
      return null;
    }
    if (Date.now() >= entry.expiresAt) {
      this.store.delete(key);
      this.stats.misses += 1;
      return null;
    }
    // Refresh LRU position
    this.store.delete(key);
    this.store.set(key, entry);
    this.stats.hits += 1;
    return entry;
  }

  set(key, { namespace, body, statusCode = 200, ttlMs = 60000 }) {
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) this.store.delete(oldestKey);
    }

    const serialized = typeof body === 'string' ? body : JSON.stringify(body);
    const etag = `W/"${crypto.createHash('sha1').update(serialized).digest('hex').slice(0, 20)}"`;

    this.store.set(key, {
      namespace,
      body,
      etag,
      statusCode,
      createdAt: Date.now(),
      expiresAt: Date.now() + ttlMs,
    });

    return etag;
  }

  invalidate(namespace) {
    let removed = 0;
    for (const [key, entry] of this.store.entries()) {
      if (!namespace || entry.namespace === namespace) {
        this.store.delete(key);
        removed += 1;
      }
    }
    if (removed > 0) this.stats.invalidations += removed;
    return removed;
  }

  clearAll() {
    const count = this.store.size;
    this.store.clear();
    this.stats.invalidations += count;
    return count;
  }

  getStats() {
    this.pruneExpired();
    const total = this.stats.hits + this.stats.misses;
    return {
      entries: this.store.size,
      maxEntries: this.maxEntries,
      hits: this.stats.hits,
      misses: this.stats.misses,
      invalidations: this.stats.invalidations,
      hitRate: total > 0 ? `${Math.round((this.stats.hits / total) * 100)}%` : '0%',
    };
  }
}

export const cacheStore = new ResponseCacheStore({ maxEntries: 250 });

/**
 * Middleware: Cache GET JSON responses with TTL, ETag, 304 Not Modified, and Cache-Control.
 * @param {object} options
 * @param {string} options.namespace - Cache bucket name (e.g. 'products', 'categories', 'media')
 * @param {number} options.ttlSeconds - Server-side cache TTL in seconds
 * @param {number} options.browserMaxAge - Browser Cache-Control max-age in seconds
 */
export function cacheResponse({
  namespace = 'default',
  ttlSeconds = Number(process.env.CACHE_TTL_SECONDS) || 60,
  browserMaxAge = 30,
} = {}) {
  const ttlMs = Math.max(5, ttlSeconds) * 1000;

  return (req, res, next) => {
    if (req.method !== 'GET') return next();

    // Allow explicit cache bypass via ?nocache=1 or Cache-Control: no-cache
    const bypass =
      req.query?.nocache === '1' ||
      (req.headers['cache-control'] || '').includes('no-cache');

    const cacheKey = `${namespace}:${req.originalUrl}`;

    if (!bypass) {
      const cached = cacheStore.get(cacheKey);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('ETag', cached.etag);
        res.setHeader(
          'Cache-Control',
          `public, max-age=${browserMaxAge}, stale-while-revalidate=${ttlSeconds}`
        );

        if (req.headers['if-none-match'] === cached.etag) {
          return res.status(304).end();
        }

        return res.status(cached.statusCode).json(cached.body);
      }
    }

    res.setHeader('X-Cache', bypass ? 'BYPASS' : 'MISS');

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const etag = cacheStore.set(cacheKey, {
          namespace,
          body,
          statusCode: res.statusCode,
          ttlMs,
        });
        res.setHeader('ETag', etag);
        res.setHeader(
          'Cache-Control',
          `public, max-age=${browserMaxAge}, stale-while-revalidate=${ttlSeconds}`
        );
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (req.headers['if-none-match'] === etag) {
          return res.status(304).end();
        }
        return res.send(JSON.stringify(body));
      }
      return originalJson(body);
    };

    next();
  };
}

/**
 * Middleware: Mark private/sensitive endpoints as non-cacheable.
 */
export function noCache(req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}

/**
 * Invalidate one or more cache namespaces after a write operation.
 */
export function invalidateCache(...namespaces) {
  let total = 0;
  for (const ns of namespaces) {
    total += cacheStore.invalidate(ns);
  }
  return total;
}
