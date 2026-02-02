---
name: fastify-error-handling
description: Implement robust error handling in Fastify applications. Covers custom error handlers, validation errors, async errors, and error response formatting. Use for production-grade Fastify APIs.
license: Apache-2.0
compatibility: Fastify 4.x+, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: fastify
  category: backend
  runtime: nodejs
  platform: multi
  tags: [fastify, error-handling, validation, async, production]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Fastify Error Handling

## When to use this skill

Use this skill when building production-grade Fastify APIs that need robust error handling for validation, async operations, and consistent error responses.

**Primary Use Cases:**
- Consistent API error responses
- Validation error formatting
- Async error handling
- Production error logging

**Trigger Keywords:**
Fastify error handling, error handler, validation errors, async errors, error response, HTTP errors

## Instructions

### Step 1: Custom Error Classes

```typescript
// errors/httpError.ts
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export class NotFoundError extends HttpError {
  constructor(resource: string, id?: string) {
    super(
      404,
      id ? `${resource} with id '${id}' not found` : `${resource} not found`,
      'NOT_FOUND'
    );
  }
}

export class ValidationError extends HttpError {
  constructor(details: unknown) {
    super(400, 'Validation failed', 'VALIDATION_ERROR', details);
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message = 'Unauthorized') {
    super(401, message, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends HttpError {
  constructor(message = 'Forbidden') {
    super(403, message, 'FORBIDDEN');
  }
}

export class ConflictError extends HttpError {
  constructor(message: string) {
    super(409, message, 'CONFLICT');
  }
}
```

### Step 2: Global Error Handler

```typescript
// plugins/errorHandler.ts
import { FastifyInstance, FastifyError } from 'fastify';
import { HttpError } from '../errors/httpError.js';

export function registerErrorHandler(fastify: FastifyInstance) {
  fastify.setErrorHandler((error, request, reply) => {
    // Log the error
    request.log.error({
      err: error,
      requestId: request.id,
      method: request.method,
      url: request.url
    });

    // Handle known HTTP errors
    if (error instanceof HttpError) {
      return reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details
        }
      });
    }

    // Handle Fastify validation errors
    if (error.validation) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: error.validation.map(v => ({
            field: v.instancePath || v.params?.missingProperty,
            message: v.message,
            keyword: v.keyword
          }))
        }
      });
    }

    // Handle specific Fastify errors
    if (error.statusCode) {
      return reply.status(error.statusCode).send({
        error: {
          code: error.code || 'ERROR',
          message: error.message
        }
      });
    }

    // Unknown errors (500)
    const isProduction = process.env.NODE_ENV === 'production';
    return reply.status(500).send({
      error: {
        code: 'INTERNAL_ERROR',
        message: isProduction ? 'Internal server error' : error.message,
        ...(isProduction ? {} : { stack: error.stack })
      }
    });
  });
}
```

### Step 3: Not Found Handler

```typescript
fastify.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${request.method} ${request.url} not found`
    }
  });
});
```

### Step 4: Async Error Handling

```typescript
// No try-catch needed - Fastify handles Promise rejections
fastify.get('/users/:id', async (request) => {
  const user = await userService.findById(request.params.id);
  
  if (!user) {
    throw new NotFoundError('User', request.params.id);
  }
  
  return user;
});

// Errors from async operations are automatically caught
fastify.post('/users', async (request) => {
  try {
    return await userService.create(request.body);
  } catch (error) {
    if (error.code === 'UNIQUE_VIOLATION') {
      throw new ConflictError('User with this email already exists');
    }
    throw error; // Re-throw unknown errors
  }
});
```

### Step 5: Schema Validation Error Formatting

```typescript
// Custom schema error formatter
fastify.setSchemaErrorFormatter((errors, dataVar) => {
  return new Error(
    errors.map(e => {
      const field = e.instancePath.replace(/^\//, '') || e.params?.missingProperty || 'body';
      return `${field}: ${e.message}`;
    }).join('; ')
  );
});
```

## Examples

### Example 1: Complete Error Setup

```typescript
import Fastify from 'fastify';
import { HttpError, NotFoundError, ValidationError } from './errors/httpError.js';

const app = Fastify({ logger: true });

// Error handler
app.setErrorHandler((error, request, reply) => {
  if (error instanceof HttpError) {
    return reply.status(error.statusCode).send({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details && { details: error.details })
      }
    });
  }

  if (error.validation) {
    return reply.status(400).send({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request',
        details: error.validation
      }
    });
  }

  request.log.error(error);
  return reply.status(500).send({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    }
  });
});

// 404 handler
app.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Cannot ${request.method} ${request.url}`
    }
  });
});
```

### Example 2: Error Response Schema

```typescript
import { Type } from '@sinclair/typebox';

const ErrorResponseSchema = Type.Object({
  success: Type.Literal(false),
  error: Type.Object({
    code: Type.String(),
    message: Type.String(),
    details: Type.Optional(Type.Unknown())
  })
});

// Use in route schema
fastify.get('/users/:id', {
  schema: {
    response: {
      200: UserSchema,
      404: ErrorResponseSchema,
      500: ErrorResponseSchema
    }
  }
}, handler);
```

## Edge Cases

### Case 1: Database Connection Errors

```typescript
// Wrap database calls
async function withDbError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new HttpError(503, 'Database unavailable', 'DB_UNAVAILABLE');
    }
    throw error;
  }
}
```

### Case 2: Third-Party API Errors

```typescript
async function callExternalApi() {
  const response = await fetch(url);
  if (!response.ok) {
    throw new HttpError(502, 'External service error', 'EXTERNAL_ERROR');
  }
  return response.json();
}
```

## Troubleshooting

### Issue: Errors Not Logged

**Solution**: Ensure error handler calls `request.log.error()`.

### Issue: Stack Traces in Production

**Solution**: Check `NODE_ENV` before including stack.

## Best Practices

1. **Use custom error classes** - For consistent error handling
2. **Log all errors** - With request context
3. **Hide internals in production** - No stack traces to clients
4. **Consistent response format** - Same structure for all errors
5. **Document error codes** - In API documentation

## Success Criteria

- [ ] Custom error classes defined
- [ ] Global error handler set
- [ ] 404 handler configured
- [ ] Validation errors formatted
- [ ] Consistent response structure

## References

- [Fastify Error Handling](https://www.fastify.io/docs/latest/Reference/Errors/)
