---
name: upstash-serverless-redis
description: Serverless Redis with Upstash. Covers HTTP API, rate limiting, and edge deployment. Use for serverless Redis caching.
license: Apache-2.0
compatibility: Upstash, Edge runtimes, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: upstash
  category: database
  runtime: multi
  platform: serverless
  tags: [upstash, redis, serverless, edge, cache]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Upstash Serverless Redis

## When to use this skill

Use this skill when building serverless applications that need Redis with Upstash's HTTP-based API.

**Trigger Keywords:**
Upstash, serverless Redis, edge cache, HTTP Redis, rate limiting

## Prerequisites

```bash
npm install @upstash/redis @upstash/ratelimit
```

## Instructions

### Step 1: Basic Client

```typescript
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!
});

// Basic operations
await redis.set('key', 'value');
await redis.set('key', 'value', { ex: 3600 }); // With TTL
const value = await redis.get('key');
await redis.del('key');
```

### Step 2: Rate Limiting

```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'), // 10 requests per 10 seconds
  analytics: true
});

// Check rate limit
const { success, limit, remaining, reset } = await ratelimit.limit(userId);

if (!success) {
  return new Response('Too Many Requests', { 
    status: 429,
    headers: {
      'X-RateLimit-Limit': limit.toString(),
      'X-RateLimit-Remaining': remaining.toString(),
      'X-RateLimit-Reset': reset.toString()
    }
  });
}
```

### Step 3: JSON Operations

```typescript
// Store and retrieve JSON
await redis.set('user:1', JSON.stringify({ name: 'Alice', role: 'admin' }));
const user = await redis.get<{ name: string; role: string }>('user:1');

// Or use JSON type
await redis.json.set('user:1', '$', { name: 'Alice', role: 'admin' });
const name = await redis.json.get('user:1', '$.name');
```

### Step 4: Caching Pattern

```typescript
async function cached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 3600
): Promise<T> {
  const cached = await redis.get<T>(key);
  if (cached !== null) return cached;

  const data = await fetcher();
  await redis.set(key, JSON.stringify(data), { ex: ttlSeconds });
  return data;
}
```

## Examples

### Edge Function with Caching

```typescript
// Next.js Edge API
import { Redis } from '@upstash/redis';

export const config = { runtime: 'edge' };

const redis = Redis.fromEnv();

export default async function handler(req: Request) {
  const cacheKey = 'products:all';
  
  // Try cache
  const cached = await redis.get(cacheKey);
  if (cached) {
    return Response.json(cached);
  }
  
  // Fetch and cache
  const products = await fetchProducts();
  await redis.set(cacheKey, products, { ex: 300 });
  
  return Response.json(products);
}
```

## Best Practices

1. **Use Redis.fromEnv()** - Auto-loads from environment
2. **Set TTL on all keys** - Prevent unbounded growth
3. **Use rate limiting** - Built-in sliding window
4. **Batch operations** - Use pipeline for multiple ops

## References

- [Upstash Docs](https://upstash.com/docs/redis)
- [Upstash Rate Limiting](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview)
