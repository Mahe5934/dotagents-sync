# Rate Limiting Reference

## Algorithms

### Fixed Window
Simple but allows bursts at window boundaries.

### Sliding Window
Smoother rate limiting, prevents boundary bursts.

### Token Bucket
Allows controlled bursts while enforcing average rate.

### Leaky Bucket
Enforces strict constant rate.

## Redis Lua Script (Atomic)

```lua
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local window = tonumber(ARGV[2])

local current = tonumber(redis.call('GET', key) or 0)

if current >= limit then
  return 0
end

current = redis.call('INCR', key)
if current == 1 then
  redis.call('EXPIRE', key, window)
end

return limit - current
```

## Upstash Rate Limiting

```typescript
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});

const { success, limit, remaining } = await ratelimit.limit(identifier);
```
