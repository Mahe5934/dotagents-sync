---
name: redis-caching-patterns
description: Redis caching patterns for high-performance applications. Covers cache strategies, data structures, TTL, and pub/sub. Use when implementing caching layers.
license: Apache-2.0
compatibility: Redis 7+, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: redis
  category: database
  runtime: multi
  platform: multi
  tags: [redis, cache, performance, pub-sub, data-structures]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Redis Caching Patterns

## When to use this skill

Use this skill when implementing caching strategies with Redis for improved application performance.

**Trigger Keywords:**
Redis cache, caching layer, cache invalidation, Redis patterns, session storage, pub/sub

## Prerequisites

```bash
npm install redis
# or for serverless
npm install @upstash/redis
```

## Instructions

### Step 1: Redis Client Setup

```typescript
// src/redis.ts
import { createClient } from 'redis';

export const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redis.on('error', (err) => console.error('Redis Client Error', err));

await redis.connect();
```

### Step 2: Basic Cache Pattern

```typescript
async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 3600
): Promise<T> {
  // Try cache first
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }

  // Fetch and cache
  const data = await fetcher();
  await redis.setEx(key, ttlSeconds, JSON.stringify(data));
  return data;
}

// Usage
const user = await getCached(
  `user:${userId}`,
  () => db.users.findById(userId),
  3600 // 1 hour TTL
);
```

### Step 3: Cache-Aside with Invalidation

```typescript
class UserCache {
  private prefix = 'user:';

  async get(id: string) {
    const cached = await redis.get(this.prefix + id);
    return cached ? JSON.parse(cached) : null;
  }

  async set(id: string, user: User, ttl = 3600) {
    await redis.setEx(this.prefix + id, ttl, JSON.stringify(user));
  }

  async invalidate(id: string) {
    await redis.del(this.prefix + id);
  }

  async invalidatePattern(pattern: string) {
    const keys = await redis.keys(this.prefix + pattern);
    if (keys.length > 0) {
      await redis.del(keys);
    }
  }
}
```

### Step 4: Rate Limiting

```typescript
async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const current = await redis.incr(key);
  
  if (current === 1) {
    await redis.expire(key, windowSeconds);
  }
  
  return {
    allowed: current <= limit,
    remaining: Math.max(0, limit - current)
  };
}

// Usage
const { allowed, remaining } = await rateLimit(`rate:${ip}`, 100, 60);
```

### Step 5: Pub/Sub for Cache Invalidation

```typescript
// Publisher
async function invalidateCache(pattern: string) {
  await redis.publish('cache:invalidate', pattern);
}

// Subscriber (in each instance)
const subscriber = redis.duplicate();
await subscriber.connect();

subscriber.subscribe('cache:invalidate', async (pattern) => {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(keys);
  }
});
```

## Examples

### Example 1: Session Storage

```typescript
async function setSession(sessionId: string, data: SessionData, maxAge = 86400) {
  await redis.setEx(`session:${sessionId}`, maxAge, JSON.stringify(data));
}

async function getSession(sessionId: string): Promise<SessionData | null> {
  const data = await redis.get(`session:${sessionId}`);
  return data ? JSON.parse(data) : null;
}

async function deleteSession(sessionId: string) {
  await redis.del(`session:${sessionId}`);
}
```

### Example 2: Leaderboard with Sorted Sets

```typescript
async function addScore(userId: string, score: number) {
  await redis.zAdd('leaderboard', { score, value: userId });
}

async function getTopPlayers(count = 10) {
  return redis.zRangeWithScores('leaderboard', 0, count - 1, { REV: true });
}

async function getUserRank(userId: string) {
  return redis.zRevRank('leaderboard', userId);
}
```

## Best Practices

1. **Set TTL on all keys** - Prevent memory bloat
2. **Use prefixes** - Organize keys by type
3. **Handle cache misses** - Always have fallback
4. **Invalidate on writes** - Keep cache consistent
5. **Use pipelining** - Batch multiple operations

## References

- [Redis Commands](https://redis.io/commands/)
- [Node Redis](https://github.com/redis/node-redis)
