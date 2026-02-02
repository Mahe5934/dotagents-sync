/**
 * redisCache.ts
 * Redis caching utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { createClient, RedisClientType } from 'redis';

// ============================================================================
// Types
// ============================================================================

export interface CacheOptions {
    ttl?: number;
    prefix?: string;
}

export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetIn: number;
}

// ============================================================================
// Cache Manager
// ============================================================================

export class CacheManager {
    private client: RedisClientType;
    private prefix: string;
    private defaultTtl: number;

    constructor(client: RedisClientType, options: CacheOptions = {}) {
        this.client = client;
        this.prefix = options.prefix || 'cache:';
        this.defaultTtl = options.ttl || 3600;
    }

    private key(k: string): string {
        return this.prefix + k;
    }

    async get<T>(key: string): Promise<T | null> {
        const data = await this.client.get(this.key(key));
        return data ? JSON.parse(data) : null;
    }

    async set<T>(key: string, value: T, ttl = this.defaultTtl): Promise<void> {
        await this.client.setEx(this.key(key), ttl, JSON.stringify(value));
    }

    async getOrSet<T>(
        key: string,
        fetcher: () => Promise<T>,
        ttl = this.defaultTtl
    ): Promise<T> {
        const cached = await this.get<T>(key);
        if (cached !== null) {
            return cached;
        }

        const data = await fetcher();
        await this.set(key, data, ttl);
        return data;
    }

    async delete(key: string): Promise<void> {
        await this.client.del(this.key(key));
    }

    async deletePattern(pattern: string): Promise<number> {
        const keys = await this.client.keys(this.key(pattern));
        if (keys.length === 0) return 0;
        return this.client.del(keys);
    }

    async exists(key: string): Promise<boolean> {
        const result = await this.client.exists(this.key(key));
        return result === 1;
    }

    async ttl(key: string): Promise<number> {
        return this.client.ttl(this.key(key));
    }

    async touch(key: string, ttl = this.defaultTtl): Promise<boolean> {
        return this.client.expire(this.key(key), ttl);
    }
}

// ============================================================================
// Rate Limiter
// ============================================================================

export class RateLimiter {
    private client: RedisClientType;
    private prefix: string;

    constructor(client: RedisClientType, prefix = 'rate:') {
        this.client = client;
        this.prefix = prefix;
    }

    async check(
        key: string,
        limit: number,
        windowSeconds: number
    ): Promise<RateLimitResult> {
        const redisKey = this.prefix + key;

        const multi = this.client.multi();
        multi.incr(redisKey);
        multi.ttl(redisKey);

        const results = await multi.exec() as [number, number];
        const [current, ttl] = results;

        if (ttl === -1) {
            await this.client.expire(redisKey, windowSeconds);
        }

        return {
            allowed: current <= limit,
            remaining: Math.max(0, limit - current),
            resetIn: ttl === -1 ? windowSeconds : Math.max(0, ttl)
        };
    }

    async reset(key: string): Promise<void> {
        await this.client.del(this.prefix + key);
    }
}

// ============================================================================
// Session Store
// ============================================================================

export class SessionStore<T extends object> {
    private client: RedisClientType;
    private prefix: string;
    private maxAge: number;

    constructor(client: RedisClientType, options: { prefix?: string; maxAge?: number } = {}) {
        this.client = client;
        this.prefix = options.prefix || 'session:';
        this.maxAge = options.maxAge || 86400; // 24 hours
    }

    async get(sessionId: string): Promise<T | null> {
        const data = await this.client.get(this.prefix + sessionId);
        return data ? JSON.parse(data) : null;
    }

    async set(sessionId: string, data: T, maxAge = this.maxAge): Promise<void> {
        await this.client.setEx(this.prefix + sessionId, maxAge, JSON.stringify(data));
    }

    async touch(sessionId: string, maxAge = this.maxAge): Promise<boolean> {
        return this.client.expire(this.prefix + sessionId, maxAge);
    }

    async destroy(sessionId: string): Promise<void> {
        await this.client.del(this.prefix + sessionId);
    }
}

// ============================================================================
// Pub/Sub Helper
// ============================================================================

export class PubSubManager {
    private publisher: RedisClientType;
    private subscriber: RedisClientType;
    private handlers: Map<string, Set<(message: string) => void>> = new Map();

    constructor(client: RedisClientType) {
        this.publisher = client;
        this.subscriber = client.duplicate() as RedisClientType;
    }

    async connect(): Promise<void> {
        await this.subscriber.connect();
    }

    async publish(channel: string, message: string | object): Promise<number> {
        const msg = typeof message === 'string' ? message : JSON.stringify(message);
        return this.publisher.publish(channel, msg);
    }

    async subscribe(channel: string, handler: (message: string) => void): Promise<void> {
        if (!this.handlers.has(channel)) {
            this.handlers.set(channel, new Set());
            await this.subscriber.subscribe(channel, (message) => {
                const handlers = this.handlers.get(channel);
                if (handlers) {
                    handlers.forEach(h => h(message));
                }
            });
        }
        this.handlers.get(channel)!.add(handler);
    }

    async unsubscribe(channel: string, handler?: (message: string) => void): Promise<void> {
        if (handler) {
            this.handlers.get(channel)?.delete(handler);
        } else {
            this.handlers.delete(channel);
            await this.subscriber.unsubscribe(channel);
        }
    }
}

// ============================================================================
// Factory
// ============================================================================

export async function createRedisClient(url?: string): Promise<RedisClientType> {
    const client = createClient({ url: url || process.env.REDIS_URL });
    client.on('error', (err) => console.error('Redis Error:', err));
    await client.connect();
    return client as RedisClientType;
}

export default {
    CacheManager,
    RateLimiter,
    SessionStore,
    PubSubManager,
    createRedisClient
};
