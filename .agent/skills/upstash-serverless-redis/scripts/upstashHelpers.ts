/**
 * upstashHelpers.ts
 * Upstash Redis helper utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

// ============================================================================
// Client Factory
// ============================================================================

export function createUpstashClient(url?: string, token?: string): Redis {
    if (url && token) {
        return new Redis({ url, token });
    }
    return Redis.fromEnv();
}

// ============================================================================
// Cache Manager
// ============================================================================

export class UpstashCache {
    private redis: Redis;
    private prefix: string;
    private defaultTtl: number;

    constructor(redis: Redis, options: { prefix?: string; ttl?: number } = {}) {
        this.redis = redis;
        this.prefix = options.prefix || 'cache:';
        this.defaultTtl = options.ttl || 3600;
    }

    private key(k: string): string {
        return this.prefix + k;
    }

    async get<T>(key: string): Promise<T | null> {
        return this.redis.get<T>(this.key(key));
    }

    async set<T>(key: string, value: T, ttl = this.defaultTtl): Promise<void> {
        await this.redis.set(this.key(key), value, { ex: ttl });
    }

    async getOrSet<T>(
        key: string,
        fetcher: () => Promise<T>,
        ttl = this.defaultTtl
    ): Promise<T> {
        const cached = await this.get<T>(key);
        if (cached !== null) return cached;

        const data = await fetcher();
        await this.set(key, data, ttl);
        return data;
    }

    async delete(key: string): Promise<void> {
        await this.redis.del(this.key(key));
    }

    async invalidatePattern(pattern: string): Promise<void> {
        const keys = await this.redis.keys(this.key(pattern));
        if (keys.length > 0) {
            await this.redis.del(...keys);
        }
    }
}

// ============================================================================
// Rate Limiter Factory
// ============================================================================

export type RateLimitStrategy =
    | { type: 'fixed'; requests: number; window: string }
    | { type: 'sliding'; requests: number; window: string }
    | { type: 'token'; refillRate: number; maxTokens: number };

export function createRateLimiter(
    redis: Redis,
    strategy: RateLimitStrategy,
    options?: { prefix?: string; analytics?: boolean }
) {
    let limiter;

    switch (strategy.type) {
        case 'fixed':
            limiter = Ratelimit.fixedWindow(strategy.requests, strategy.window as any);
            break;
        case 'sliding':
            limiter = Ratelimit.slidingWindow(strategy.requests, strategy.window as any);
            break;
        case 'token':
            limiter = Ratelimit.tokenBucket(strategy.refillRate, strategy.window as any, strategy.maxTokens);
            break;
    }

    return new Ratelimit({
        redis,
        limiter,
        prefix: options?.prefix || 'ratelimit:',
        analytics: options?.analytics ?? true
    });
}

// ============================================================================
// Session Store
// ============================================================================

export class UpstashSession<T extends object> {
    private redis: Redis;
    private prefix: string;
    private maxAge: number;

    constructor(redis: Redis, options: { prefix?: string; maxAge?: number } = {}) {
        this.redis = redis;
        this.prefix = options.prefix || 'session:';
        this.maxAge = options.maxAge || 86400;
    }

    async get(sessionId: string): Promise<T | null> {
        return this.redis.get<T>(this.prefix + sessionId);
    }

    async set(sessionId: string, data: T, maxAge = this.maxAge): Promise<void> {
        await this.redis.set(this.prefix + sessionId, data, { ex: maxAge });
    }

    async update(sessionId: string, data: Partial<T>): Promise<void> {
        const existing = await this.get(sessionId);
        if (existing) {
            await this.set(sessionId, { ...existing, ...data });
        }
    }

    async destroy(sessionId: string): Promise<void> {
        await this.redis.del(this.prefix + sessionId);
    }

    async touch(sessionId: string, maxAge = this.maxAge): Promise<void> {
        await this.redis.expire(this.prefix + sessionId, maxAge);
    }
}

// ============================================================================
// Leaderboard
// ============================================================================

export class UpstashLeaderboard {
    private redis: Redis;
    private key: string;

    constructor(redis: Redis, key: string) {
        this.redis = redis;
        this.key = key;
    }

    async addScore(member: string, score: number): Promise<void> {
        await this.redis.zadd(this.key, { score, member });
    }

    async getTopN(n = 10): Promise<Array<{ member: string; score: number }>> {
        const result = await this.redis.zrange(this.key, 0, n - 1, {
            rev: true,
            withScores: true
        });

        const entries: Array<{ member: string; score: number }> = [];
        for (let i = 0; i < result.length; i += 2) {
            entries.push({
                member: result[i] as string,
                score: result[i + 1] as number
            });
        }
        return entries;
    }

    async getRank(member: string): Promise<number | null> {
        return this.redis.zrevrank(this.key, member);
    }

    async getScore(member: string): Promise<number | null> {
        return this.redis.zscore(this.key, member);
    }
}

// ============================================================================
// Middleware Factory
// ============================================================================

export function createRateLimitMiddleware(ratelimit: Ratelimit) {
    return async (identifier: string) => {
        const { success, limit, remaining, reset } = await ratelimit.limit(identifier);

        return {
            success,
            headers: {
                'X-RateLimit-Limit': limit.toString(),
                'X-RateLimit-Remaining': remaining.toString(),
                'X-RateLimit-Reset': reset.toString()
            }
        };
    };
}

export default {
    createUpstashClient,
    UpstashCache,
    createRateLimiter,
    UpstashSession,
    UpstashLeaderboard,
    createRateLimitMiddleware
};
