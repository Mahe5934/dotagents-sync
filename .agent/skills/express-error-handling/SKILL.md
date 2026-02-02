---
name: express-error-handling
description: Robust error handling patterns for Express.js APIs. Covers async errors, custom error classes, error middleware, and production error handling. Use for production-grade Express APIs.
license: Apache-2.0
compatibility: Express 4.x+, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: express
  category: backend
  runtime: nodejs
  platform: multi
  tags: [express, error-handling, async, middleware, production]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Express Error Handling

## When to use this skill

Use this skill when building production-grade Express APIs that need robust error handling for async operations and consistent error responses.

**Trigger Keywords:**
Express error handling, error middleware, async errors, error handler, Express production errors

## Instructions

### Step 1: Custom Error Classes

```typescript
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public isOperational = true
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`, 'NOT_FOUND');
  }
}

export class BadRequestError extends AppError {
  constructor(message: string) {
    super(400, message, 'BAD_REQUEST');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message, 'UNAUTHORIZED');
  }
}
```

### Step 2: Async Handler Wrapper

```typescript
import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

export const asyncHandler = (fn: AsyncHandler): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Usage
router.get('/users/:id', asyncHandler(async (req, res) => {
  const user = await userService.findById(req.params.id);
  if (!user) throw new NotFoundError('User');
  res.json(user);
}));
```

### Step 3: Error Middleware

```typescript
import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error
  console.error(`[${req.method}] ${req.path}:`, err.message);

  // Handle known errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message
      }
    });
    return;
  }

  // Handle validation errors (e.g., from Zod)
  if (err.name === 'ZodError') {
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

  // Unknown errors
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message
    }
  });
};
```

### Step 4: 404 Handler

```typescript
export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Cannot ${req.method} ${req.path}`
    }
  });
};

// Register last, before error handler
app.use(notFoundHandler);
app.use(errorHandler);
```

## Examples

### Complete Setup

```typescript
import express from 'express';

const app = express();
app.use(express.json());

// Routes
app.use('/api', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler (4 parameters required!)
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal error' });
});
```

## Best Practices

1. **Always use asyncHandler** - For async route handlers
2. **Create specific error classes** - For different error types
3. **Log all errors** - Before sending response
4. **Hide internals in production** - No stack traces

## References

- [Express Error Handling](https://expressjs.com/en/guide/error-handling.html)
