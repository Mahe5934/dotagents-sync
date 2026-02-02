---
name: rate-limiting-strategies
description: Implement rate limiting to protect APIs from abuse and DDoS attacks. Covers token bucket, sliding window, and distributed rate limiting patterns. Use when building production APIs requiring request throttling.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [rate-limiting, throttling, security, api-protection, ddos]
allowed-tools: Bash(npm:*) Read Write
---

# Rate Limiting Strategies

## When to use this skill

Use this skill when implementing rate limiting to protect APIs from abuse.

**Primary Use Cases:**
- Protecting login endpoints from brute force
- Preventing API abuse and scraping
- Implementing fair usage policies
- DDoS mitigation at application layer

**Trigger Keywords**: rate limit, throttle, requests per second, too many requests, 429, API abuse

**Related Skills**: `express-middleware-patterns`, `fastify-plugins-lifecycle`, `security-headers-helmet`

---

## Prerequisites

```bash
npm install rate-limiter-flexible
# For Redis-based distributed limiting
npm install ioredis
```

---

## Instructions

### Step 1: Token Bucket Implementation

```typescript
// lib/rateLimiter.ts
import { RateLimiterMemory, RateLimiterRedis } from 'rate-limiter-flexible';
import Redis from 'ioredis';

// Memory-based (single instance)
export const memoryLimiter = new RateLimiterMemory({
  points: 10, // Requests
  duration: 1, // Per second
});

// Redis-based (distributed)
const redis = new Redis(process.env.REDIS_URL);

export const redisLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'rl',
  points: 100, // Requests
  duration: 60, // Per minute
  blockDuration: 60, // Block for 1 minute if exceeded
});
```

### Step 2: Express Middleware

```typescript
import { Request, Response, NextFunction } from 'express';
import { redisLimiter } from './rateLimiter';

export async function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const key = req.ip || req.headers['x-forwarded-for'] as string;
  
  try {
    const result = await redisLimiter.consume(key);
    
    res.setHeader('X-RateLimit-Limit', redisLimiter.points);
    res.setHeader('X-RateLimit-Remaining', result.remainingPoints);
    res.setHeader('X-RateLimit-Reset', new Date(Date.now() + result.msBeforeNext).toISOString());
    
    next();
  } catch (rateLimitRes) {
    res.setHeader('Retry-After', Math.ceil(rateLimitRes.msBeforeNext / 1000));
    res.status(429).json({
      error: 'Too Many Requests',
      retryAfter: Math.ceil(rateLimitRes.msBeforeNext / 1000),
    });
  }
}
```

### Step 3: Fastify Plugin

```typescript
import { FastifyPluginAsync } from 'fastify';
import { RateLimiterMemory } from 'rate-limiter-flexible';

const rateLimitPlugin: FastifyPluginAsync = async (fastify) => {
  const limiter = new RateLimiterMemory({
    points: 100,
    duration: 60,
  });
  
  fastify.addHook('onRequest', async (request, reply) => {
    const key = request.ip;
    
    try {
      await limiter.consume(key);
    } catch {
      reply.code(429).send({ error: 'Too Many Requests' });
    }
  });
};
```

### Step 4: Next.js Middleware

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const rateLimit = new Map<string, { count: number; timestamp: number }>();
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100;

export function middleware(request: NextRequest) {
  const ip = request.ip ?? request.headers.get('x-forwarded-for') ?? 'unknown';
  const now = Date.now();
  
  const record = rateLimit.get(ip);
  
  if (!record || now - record.timestamp > WINDOW_MS) {
    rateLimit.set(ip, { count: 1, timestamp: now });
    return NextResponse.next();
  }
  
  if (record.count >= MAX_REQUESTS) {
    return NextResponse.json(
      { error: 'Too Many Requests' },
      { status: 429 }
    );
  }
  
  record.count++;
  return NextResponse.next();
}
```

---

## Examples

### Example 1: Per-User Limiting

```typescript
// Different limits for authenticated vs anonymous
const authLimiter = new RateLimiterMemory({ points: 1000, duration: 60 });
const anonLimiter = new RateLimiterMemory({ points: 20, duration: 60 });

async function rateLimit(req: Request) {
  const limiter = req.user ? authLimiter : anonLimiter;
  const key = req.user?.id || req.ip;
  await limiter.consume(key);
}
```

### Example 2: Endpoint-Specific Limits

```typescript
const loginLimiter = new RateLimiterMemory({
  points: 5, // 5 attempts
  duration: 60 * 15, // Per 15 minutes
  blockDuration: 60 * 15, // Block for 15 minutes
});

app.post('/login', async (req, res) => {
  try {
    await loginLimiter.consume(req.ip);
    // Process login
  } catch {
    res.status(429).json({ error: 'Too many login attempts' });
  }
});
```

---

## Best Practices

1. **Use Distributed Storage**: Redis for multi-instance deployments
2. **Set Headers**: Include X-RateLimit-* headers for client awareness
3. **Differentiate Endpoints**: Stricter limits for sensitive endpoints

---

## Success Criteria

- [ ] Rate limits enforced correctly
- [ ] 429 responses include Retry-After header
- [ ] Distributed limiting works across instances
- [ ] Different endpoints have appropriate limits

---

## References

- [rate-limiter-flexible](https://github.com/animir/node-rate-limiter-flexible)
- [RFC 6585 - 429 Status Code](https://datatracker.ietf.org/doc/html/rfc6585)
