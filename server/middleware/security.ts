import type { NextFunction, Request, Response } from 'express';
import { serverConfig } from '../config/env.ts';

interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();

export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  if (serverConfig.nodeEnv === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (origin) {
    const normalized = origin.replace(/\/+$/, '');
    const hostHeader = req.headers.host;
    const isSameOrigin =
      Boolean(hostHeader) &&
      (normalized === `https://${hostHeader}` || normalized === `http://${hostHeader}`);

    if (isSameOrigin || serverConfig.corsOrigins.includes(normalized)) {
      res.setHeader('Access-Control-Allow-Origin', normalized);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    } else if (req.method === 'OPTIONS') {
      res.status(403).json({ error: 'Origin not permitted by CORS policy.' });
      return;
    }
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  next();
}

export function createRateLimiter(options: {
  keyPrefix: string;
  windowMs: number;
  maxRequests: number;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : '') ||
      req.ip ||
      'unknown';

    const bucketKey = `${options.keyPrefix}:${ip}`;
    const now = Date.now();
    const existing = buckets.get(bucketKey);

    if (!existing || now >= existing.resetAt) {
      buckets.set(bucketKey, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        errorCode: 'rate_limited',
        error: `Too many requests. Please wait ${retryAfterSec} seconds before trying again.`,
      });
      return;
    }

    existing.count += 1;
    next();
  };
}

// Periodically prune expired rate-limit entries to prevent unbounded memory growth
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets.entries()) {
    if (now >= bucket.resetAt) {
      buckets.delete(key);
    }
  }
}, 60_000).unref();
