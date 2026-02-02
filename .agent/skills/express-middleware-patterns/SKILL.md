---
name: express-middleware-patterns
description: Common Express middleware patterns including authentication, validation, logging, and error handling. Use when building Express APIs that need reusable middleware components.
license: Apache-2.0
compatibility: Express 4.x+, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: express
  category: backend
  runtime: nodejs
  platform: multi
  tags: [express, middleware, authentication, validation, logging]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Express Middleware Patterns

## When to use this skill

Use this skill when building Express.js APIs that need reusable middleware components for authentication, validation, logging, and request processing.

**Trigger Keywords:**
Express middleware, authentication middleware, validation middleware, request logging, middleware chain

## Instructions

### Step 1: Middleware Basics

```typescript
import { Request, Response, NextFunction, RequestHandler } from 'express';

// Basic middleware pattern
const loggerMiddleware: RequestHandler = (req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next(); // Pass to next middleware
};

// Middleware with options (factory pattern)
function createLogger(options: { level: string }): RequestHandler {
  return (req, res, next) => {
    if (options.level === 'verbose') {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    }
    next();
  };
}

// Usage
app.use(createLogger({ level: 'verbose' }));
```

### Step 2: Authentication Middleware

```typescript
interface AuthenticatedRequest extends Request {
  user?: { id: string; email: string; role: string };
}

const authenticate: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }
  
  try {
    const user = await verifyToken(token);
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Role-based authorization
function authorize(...roles: string[]): RequestHandler {
  return (req: AuthenticatedRequest, res, next) => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    
    next();
  };
}

// Usage
router.get('/admin', authenticate, authorize('admin'), handler);
```

### Step 3: Validation Middleware

```typescript
import { z, ZodSchema } from 'zod';

interface ValidatedRequest<T> extends Request {
  validated: T;
}

function validate<T>(schema: ZodSchema<T>): RequestHandler {
  return (req: ValidatedRequest<T>, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });
    
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.errors
      });
      return;
    }
    
    req.validated = result.data;
    next();
  };
}

// Usage
const CreateUserSchema = z.object({
  body: z.object({
    email: z.string().email(),
    name: z.string().min(1)
  })
});

router.post('/users', validate(CreateUserSchema), (req: ValidatedRequest<typeof CreateUserSchema._output>, res) => {
  const { email, name } = req.validated.body;
  // Create user
});
```

### Step 4: Request Timing

```typescript
const timing: RequestHandler = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  
  next();
};
```

### Step 5: Rate Limiting

```typescript
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function rateLimit(options: { windowMs: number; max: number }): RequestHandler {
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const record = rateLimits.get(key);
    
    if (!record || record.resetAt < now) {
      rateLimits.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    
    if (record.count >= options.max) {
      res.status(429).json({ error: 'Too many requests' });
      return;
    }
    
    record.count++;
    next();
  };
}
```

## Examples

### Complete Middleware Stack

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

// Security
app.use(helmet());
app.use(cors());

// Body parsing
app.use(express.json());

// Request logging
app.use(timing);

// Rate limiting
app.use(rateLimit({ windowMs: 60000, max: 100 }));

// Routes
app.use('/api', authenticate, apiRoutes);

// Error handling (must be last)
app.use(errorHandler);
```

## Best Practices

1. **Order matters** - Security > Parsing > Logging > Routes > Errors
2. **Use factory functions** - For configurable middleware
3. **Always call next()** - Or send a response
4. **Type your requests** - Extend Request interface

## References

- [Express Middleware Guide](https://expressjs.com/en/guide/using-middleware.html)
