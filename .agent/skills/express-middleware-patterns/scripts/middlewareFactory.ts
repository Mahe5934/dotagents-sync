/**
 * middlewareFactory.ts
 * Express middleware factory utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodSchema, z } from 'zod';

// ============================================================================
// Types
// ============================================================================

export interface AuthUser {
    id: string;
    email: string;
    role: string;
}

export interface AuthenticatedRequest extends Request {
    user?: AuthUser;
}

export interface ValidatedRequest<T> extends Request {
    validated?: T;
}

export interface RateLimitOptions {
    windowMs: number;
    max: number;
    keyGenerator?: (req: Request) => string;
    message?: string;
}

// ============================================================================
// Authentication Middleware
// ============================================================================

export function createAuthMiddleware(
    verifyToken: (token: string) => Promise<AuthUser>
): RequestHandler {
    return async (req: AuthenticatedRequest, res, next) => {
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        try {
            req.user = await verifyToken(token);
            next();
        } catch (error) {
            res.status(401).json({ error: 'Invalid or expired token' });
        }
    };
}

export function createRoleMiddleware(...allowedRoles: string[]): RequestHandler {
    return (req: AuthenticatedRequest, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({ error: 'Insufficient permissions' });
            return;
        }

        next();
    };
}

// ============================================================================
// Validation Middleware
// ============================================================================

export function validate<T extends ZodSchema>(schema: T): RequestHandler {
    return (req: ValidatedRequest<z.infer<T>>, res, next) => {
        const result = schema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params
        });

        if (!result.success) {
            res.status(400).json({
                error: 'Validation failed',
                details: result.error.errors.map(err => ({
                    path: err.path.join('.'),
                    message: err.message
                }))
            });
            return;
        }

        req.validated = result.data;
        next();
    };
}

export function validateBody<T extends ZodSchema>(schema: T): RequestHandler {
    return (req: ValidatedRequest<{ body: z.infer<T> }>, res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            res.status(400).json({
                error: 'Validation failed',
                details: result.error.errors
            });
            return;
        }

        req.validated = { body: result.data };
        next();
    };
}

// ============================================================================
// Rate Limiting
// ============================================================================

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(options: RateLimitOptions): RequestHandler {
    const {
        windowMs,
        max,
        keyGenerator = (req) => req.ip || 'unknown',
        message = 'Too many requests, please try again later'
    } = options;

    return (req, res, next) => {
        const key = keyGenerator(req);
        const now = Date.now();
        const record = rateLimitStore.get(key);

        // Reset or create new record
        if (!record || record.resetAt < now) {
            rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
            res.setHeader('X-RateLimit-Limit', max);
            res.setHeader('X-RateLimit-Remaining', max - 1);
            next();
            return;
        }

        // Check limit
        if (record.count >= max) {
            res.status(429).json({ error: message });
            return;
        }

        // Increment
        record.count++;
        res.setHeader('X-RateLimit-Limit', max);
        res.setHeader('X-RateLimit-Remaining', max - record.count);
        next();
    };
}

// ============================================================================
// Logging
// ============================================================================

export interface LogOptions {
    level?: 'minimal' | 'standard' | 'verbose';
    logger?: (message: string) => void;
}

export function createLogger(options: LogOptions = {}): RequestHandler {
    const { level = 'standard', logger = console.log } = options;

    return (req, res, next) => {
        const start = Date.now();

        res.on('finish', () => {
            const duration = Date.now() - start;

            switch (level) {
                case 'minimal':
                    logger(`${res.statusCode} ${req.method} ${req.path}`);
                    break;
                case 'standard':
                    logger(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
                    break;
                case 'verbose':
                    logger(JSON.stringify({
                        timestamp: new Date().toISOString(),
                        method: req.method,
                        path: req.path,
                        status: res.statusCode,
                        duration,
                        ip: req.ip,
                        userAgent: req.headers['user-agent']
                    }));
                    break;
            }
        });

        next();
    };
}

// ============================================================================
// Request ID
// ============================================================================

export function createRequestId(): RequestHandler {
    return (req, res, next) => {
        const requestId = req.headers['x-request-id'] as string || crypto.randomUUID();
        res.setHeader('X-Request-ID', requestId);
        (req as any).requestId = requestId;
        next();
    };
}

// ============================================================================
// Async Handler
// ============================================================================

export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
): RequestHandler {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

// ============================================================================
// CORS
// ============================================================================

export interface CorsOptions {
    origin?: string | string[] | ((origin: string) => boolean);
    methods?: string[];
    credentials?: boolean;
}

export function createCors(options: CorsOptions = {}): RequestHandler {
    const {
        origin = '*',
        methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        credentials = false
    } = options;

    return (req, res, next) => {
        const reqOrigin = req.headers.origin;

        // Determine allowed origin
        let allowedOrigin = '*';
        if (typeof origin === 'string') {
            allowedOrigin = origin;
        } else if (Array.isArray(origin) && reqOrigin && origin.includes(reqOrigin)) {
            allowedOrigin = reqOrigin;
        } else if (typeof origin === 'function' && reqOrigin && origin(reqOrigin)) {
            allowedOrigin = reqOrigin;
        }

        res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
        res.setHeader('Access-Control-Allow-Methods', methods.join(', '));
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        if (credentials) {
            res.setHeader('Access-Control-Allow-Credentials', 'true');
        }

        if (req.method === 'OPTIONS') {
            res.status(204).end();
            return;
        }

        next();
    };
}

export default {
    createAuthMiddleware,
    createRoleMiddleware,
    validate,
    validateBody,
    createRateLimiter,
    createLogger,
    createRequestId,
    asyncHandler,
    createCors
};
