/**
 * errorSystem.ts
 * Complete error handling system for Fastify
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// ============================================================================
// Error Classes
// ============================================================================

export class HttpError extends Error {
    public readonly statusCode: number;
    public readonly code: string;
    public readonly details?: unknown;
    public readonly isOperational: boolean;

    constructor(
        statusCode: number,
        message: string,
        code?: string,
        details?: unknown
    ) {
        super(message);
        this.name = 'HttpError';
        this.statusCode = statusCode;
        this.code = code || 'ERROR';
        this.details = details;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class BadRequestError extends HttpError {
    constructor(message: string, details?: unknown) {
        super(400, message, 'BAD_REQUEST', details);
    }
}

export class UnauthorizedError extends HttpError {
    constructor(message = 'Authentication required') {
        super(401, message, 'UNAUTHORIZED');
    }
}

export class ForbiddenError extends HttpError {
    constructor(message = 'Access denied') {
        super(403, message, 'FORBIDDEN');
    }
}

export class NotFoundError extends HttpError {
    constructor(resource: string, id?: string) {
        const message = id
            ? `${resource} with ID '${id}' not found`
            : `${resource} not found`;
        super(404, message, 'NOT_FOUND', { resource, id });
    }
}

export class ConflictError extends HttpError {
    constructor(message: string, details?: unknown) {
        super(409, message, 'CONFLICT', details);
    }
}

export class ValidationError extends HttpError {
    constructor(errors: ValidationErrorDetail[]) {
        super(422, 'Validation failed', 'VALIDATION_ERROR', errors);
    }
}

export class TooManyRequestsError extends HttpError {
    constructor(retryAfter?: number) {
        super(429, 'Too many requests', 'RATE_LIMIT_EXCEEDED', { retryAfter });
    }
}

export class InternalError extends HttpError {
    constructor(message = 'Internal server error') {
        super(500, message, 'INTERNAL_ERROR');
        this.isOperational = false;
    }
}

export class ServiceUnavailableError extends HttpError {
    constructor(service: string) {
        super(503, `${service} is temporarily unavailable`, 'SERVICE_UNAVAILABLE');
    }
}

// ============================================================================
// Types
// ============================================================================

export interface ValidationErrorDetail {
    field: string;
    message: string;
    value?: unknown;
}

export interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
        requestId?: string;
        timestamp?: string;
    };
}

export interface ErrorHandlerOptions {
    includeStack?: boolean;
    includeRequestId?: boolean;
    includeTimestamp?: boolean;
    logErrors?: boolean;
}

// ============================================================================
// Error Handler Factory
// ============================================================================

export function createErrorHandler(options: ErrorHandlerOptions = {}) {
    const {
        includeStack = process.env.NODE_ENV !== 'production',
        includeRequestId = true,
        includeTimestamp = true,
        logErrors = true
    } = options;

    return function errorHandler(
        error: Error,
        request: FastifyRequest,
        reply: FastifyReply
    ): void {
        // Log the error
        if (logErrors) {
            request.log.error({
                err: error,
                requestId: request.id,
                method: request.method,
                url: request.url,
                body: request.body
            });
        }

        // Build response
        const response: ErrorResponse = {
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An unexpected error occurred'
            }
        };

        // Add optional fields
        if (includeRequestId) {
            response.error.requestId = request.id;
        }
        if (includeTimestamp) {
            response.error.timestamp = new Date().toISOString();
        }

        // Handle HttpError
        if (error instanceof HttpError) {
            response.error.code = error.code;
            response.error.message = error.message;
            if (error.details) {
                response.error.details = error.details;
            }
            reply.status(error.statusCode).send(response);
            return;
        }

        // Handle Fastify validation errors
        if ('validation' in error && Array.isArray((error as any).validation)) {
            const validationErrors = (error as any).validation;
            response.error.code = 'VALIDATION_ERROR';
            response.error.message = 'Request validation failed';
            response.error.details = validationErrors.map((v: any) => ({
                field: v.instancePath?.replace(/^\//, '') || v.params?.missingProperty || 'body',
                message: v.message,
                keyword: v.keyword
            }));
            reply.status(400).send(response);
            return;
        }

        // Handle Fastify errors with statusCode
        if ('statusCode' in error) {
            const statusCode = (error as any).statusCode;
            response.error.code = (error as any).code || 'ERROR';
            response.error.message = error.message;
            reply.status(statusCode).send(response);
            return;
        }

        // Unknown errors
        if (includeStack) {
            response.error.details = { stack: error.stack };
        }
        response.error.message = includeStack ? error.message : 'An unexpected error occurred';
        reply.status(500).send(response);
    };
}

// ============================================================================
// Plugin
// ============================================================================

export function registerErrorHandling(
    fastify: FastifyInstance,
    options: ErrorHandlerOptions = {}
): void {
    // Set error handler
    fastify.setErrorHandler(createErrorHandler(options));

    // Set 404 handler
    fastify.setNotFoundHandler((request, reply) => {
        const response: ErrorResponse = {
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: `Route ${request.method} ${request.url} not found`,
                ...(options.includeRequestId && { requestId: request.id }),
                ...(options.includeTimestamp && { timestamp: new Date().toISOString() })
            }
        };
        reply.status(404).send(response);
    });
}

// ============================================================================
// Helpers
// ============================================================================

/**
 * Wrap async handlers to catch errors
 */
export function asyncHandler<T>(
    fn: (request: FastifyRequest, reply: FastifyReply) => Promise<T>
) {
    return async (request: FastifyRequest, reply: FastifyReply): Promise<T> => {
        try {
            return await fn(request, reply);
        } catch (error) {
            throw error; // Let Fastify error handler catch it
        }
    };
}

/**
 * Assert condition or throw error
 */
export function assertOrThrow(
    condition: boolean,
    ErrorClass: new (message: string) => HttpError,
    message: string
): asserts condition {
    if (!condition) {
        throw new ErrorClass(message);
    }
}

/**
 * Wrap external service calls
 */
export async function withServiceError<T>(
    serviceName: string,
    fn: () => Promise<T>
): Promise<T> {
    try {
        return await fn();
    } catch (error) {
        if (error instanceof HttpError) throw error;
        throw new ServiceUnavailableError(serviceName);
    }
}

export default {
    HttpError,
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError,
    ValidationError,
    TooManyRequestsError,
    InternalError,
    ServiceUnavailableError,
    createErrorHandler,
    registerErrorHandling,
    asyncHandler,
    assertOrThrow,
    withServiceError
};
