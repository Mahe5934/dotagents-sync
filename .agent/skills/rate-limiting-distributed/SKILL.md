---
name: rate-limiting-distributed
description: Implement distributed rate limiting for multi-instance deployments. Covers Redis-based limiters, sliding window algorithms, and coordination patterns. Use when rate limiting across multiple server instances.
license: Apache-2.0
compatibility: Node.js 18+, Redis 7+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: deployment
  tags: [rate-limiting, redis, distributed, scaling, security]
allowed-tools: Bash(npm:*) Read Write
---

# Distributed Rate Limiting

## When to use this skill

Use when implementing rate limiting across multiple server instances using shared state.

**Primary Use Cases:**
- Multi-instance API deployments
- Microservices rate coordination
- Global rate limits across regions
- Preventing abuse at scale

**Trigger Keywords:** distributed rate limit, Redis rate limit, sliding window, token bucket, multi-instance

## Prerequisites

```bash
npm install ioredis rate-limiter-flexible
```

## Instructions

### Step 1: Redis Connection

```typescript
// src/lib/redis.ts
import Redis from 'ioredis';

export const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: 3
});
```

### Step 2: Sliding Window Limiter

```typescript
// src/middleware/rateLimiter.ts
import { RateLimiterRedis } from 'rate-limiter-flexible';
import { redis } from '../lib/redis';

const rateLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'rl',
  points: 100,        // requests
  duration: 60,       // per 60 seconds
  blockDuration: 60   // block for 60s if exceeded
});

export async function rateLimit(req, res, next) {
  const key = req.ip || req.headers['x-forwarded-for'];
  
  try {
    const result = await rateLimiter.consume(key);
    
    res.set({
      'X-RateLimit-Limit': '100',
      'X-RateLimit-Remaining': result.remainingPoints.toString(),
      'X-RateLimit-Reset': new Date(Date.now() + result.msBeforeNext).toISOString()
    });
    
    next();
  } catch (rejRes) {
    res.set({
      'Retry-After': Math.ceil(rejRes.msBeforeNext / 1000).toString(),
      'X-RateLimit-Remaining': '0'
    });
    res.status(429).json({ error: 'Too many requests' });
  }
}
```

### Step 3: Token Bucket Algorithm

```typescript
import { RateLimiterRedis } from 'rate-limiter-flexible';

// Token bucket: allows bursts
const burstLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'burst',
  points: 10,       // bucket size (burst capacity)
  duration: 1,      // refill 10 tokens per second
});

// Fixed window for sustained rate
const sustainedLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'sustained',
  points: 1000,
  duration: 3600    // 1000 per hour
});

// Combined limiter
export async function combinedRateLimit(key: string) {
  await Promise.all([
    burstLimiter.consume(key),
    sustainedLimiter.consume(key)
  ]);
}
```

### Step 4: Per-User Limits

```typescript
// Different limits by user tier
const tierLimits = {
  free: { points: 100, duration: 3600 },
  pro: { points: 1000, duration: 3600 },
  enterprise: { points: 10000, duration: 3600 }
};

export function createUserLimiter(tier: string) {
  const config = tierLimits[tier] || tierLimits.free;
  
  return new RateLimiterRedis({
    storeClient: redis,
    keyPrefix: `rl:${tier}`,
    ...config
  });
}
```

### Step 5: Graceful Degradation

```typescript
import { RateLimiterMemory } from 'rate-limiter-flexible';

const memoryFallback = new RateLimiterMemory({
  points: 100,
  duration: 60
});

export async function resilientRateLimit(key: string) {
  try {
    return await rateLimiter.consume(key);
  } catch (err) {
    if (err instanceof Error) {
      // Redis connection error - fallback to memory
      console.error('Redis error, using memory limiter');
      return await memoryFallback.consume(key);
    }
    throw err; // Rate limit exceeded
  }
}
```

## Algorithms Comparison

| Algorithm | Burst Handling | Memory | Accuracy |
|-----------|---------------|--------|----------|
| Fixed Window | Allows 2x burst at boundary | Low | Low |
| Sliding Window | Smooth limiting | Medium | High |
| Token Bucket | Controlled bursts | Low | High |
| Leaky Bucket | No bursts | Low | High |

## Best Practices

1. **Use sliding window** - Most accurate for APIs
2. **Set appropriate headers** - Help clients self-throttle
3. **Fallback to memory** - When Redis unavailable
4. **Different limits per tier** - Fair usage policies

## Success Criteria

- [ ] Rate limiting works across instances
- [ ] Graceful fallback on Redis failure
- [ ] Appropriate headers returned
- [ ] Per-user limits implemented

## References

- [rate-limiter-flexible](https://github.com/animir/node-rate-limiter-flexible)
- [Redis Rate Limiting](https://redis.io/commands/incr/#pattern-rate-limiter)
