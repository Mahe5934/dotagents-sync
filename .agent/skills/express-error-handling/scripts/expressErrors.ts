/**
 * expressErrors.ts
 * Express error handling utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { Request, Response, NextFunction, ErrorRequestHandler, RequestHandler } from 'express';

// ============================================================================
// Error Classes
// ============================================================================

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: string;
    public readonly details?: unknown;
    public readonly isOperational: boolean;

    constructor(
        statusCode: number,
        message: string,
        code = 'ERROR',
        details?: unknown
    ) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class BadRequestError extends AppError {
    constructor(message: string, details?: unknown) {
        super(400, message, 'BAD_REQUEST', details);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'Authentication required') {
        super(401, message, 'UNAUTHORIZED');
    }
}

export class ForbiddenError extends AppError {
    constructor(message = 'Access denied') {
        super(403, message, 'FORBIDDEN');
    }
}

export class NotFoundError extends AppError {
    constructor(resource: string, id?: string) {
        super(
            404,
            id ? `${resource} with ID '${id}' not found` : `${resource} not found`,
            'NOT_FOUND',
            { resource, id }
        );
    }
}

export class ConflictError extends AppError {
    constructor(message: string) {
        super(409, message, 'CONFLICT');
    }
}

export class ValidationError extends AppError {
    constructor(errors: Array<{ field: string; message: string }>) {
        super(422, 'Validation failed', 'VALIDATION_ERROR', errors);
    }
}

export class TooManyRequestsError extends AppError {
    constructor(retryAfter?: number) {
        super(429, 'Too many requests', 'RATE_LIMIT_EXCEEDED', { retryAfter });
    }
}

// ============================================================================
// Async Handler
// ============================================================================

type AsyncHandler = (
    req: Request,
    res: Response,
    next: NextFunction
) => Promise<void>;

export function asyncHandler(fn: AsyncHandler): RequestHandler {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

// ============================================================================
// Error Handler Factory
// ============================================================================

export interface ErrorHandlerOptions {
    includeStack?: boolean;
    logErrors?: boolean;
    logger?: (error: Error, req: Request) => void;
}

export function createErrorHandler(options: ErrorHandlerOptions = {}): ErrorRequestHandler {
    const {
        includeStack = process.env.NODE_ENV !== 'production',
        logErrors = true,
        logger = (error, req) => console.error(`[${req.method}] ${req.path}:`, error)
    } = options;

    return (err: Error, req: Request, res: Response, _next: NextFunction): void => {
        if (logErrors) {
            logger(err, req);
        }

        // Handle AppError
        if (err instanceof AppError) {
            res.status(err.statusCode).json({
                success: false,
                error: {
                    code: err.code,
                    message: err.message,
                    ...(err.details && { details: err.details })
                }
            });
            return;
        }

        // Handle Zod validation errors
        if (err.name === 'ZodError' && 'errors' in err) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Validation failed',
                    details: (err as any).errors
                }
            });
            return;
        }

        // Handle JWT errors
        if (err.name === 'JsonWebTokenError') {
            res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_TOKEN',
                    message: 'Invalid token'
                }
            });
            return;
        }

        if (err.name === 'TokenExpiredError') {
            res.status(401).json({
                success: false,
                error: {
                    code: 'TOKEN_EXPIRED',
                    message: 'Token expired'
                }
            });
            return;
        }

        // Unknown errors
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: includeStack ? err.message : 'Internal server error',
                ...(includeStack && { stack: err.stack })
            }
        });
    };
}

// ============================================================================
// Not Found Handler
// ============================================================================

export function createNotFoundHandler(): RequestHandler {
    return (req, res) => {
        res.status(404).json({
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: `Cannot ${req.method} ${req.path}`
            }
        });
    };
}

// ============================================================================
// Setup Helper
// ============================================================================

import { Application } from 'express';

export function setupErrorHandling(app: Application, options?: ErrorHandlerOptions): void {
    // Must be after all routes
    app.use(createNotFoundHandler());
    app.use(createErrorHandler(options));
}

export default {
    AppError,
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError,
    ValidationError,
    TooManyRequestsError,
    asyncHandler,
    createErrorHandler,
    createNotFoundHandler,
    setupErrorHandling
};
