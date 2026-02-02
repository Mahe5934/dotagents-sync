---
name: hono-middleware-patterns
description: Implement middleware patterns in Hono for edge-native APIs. Covers built-in middleware, custom middleware creation, authentication, rate limiting, and context management. Use when building robust Hono APIs with reusable middleware.
license: Apache-2.0
compatibility: Hono 4.x+, Works on Cloudflare Workers, Deno, Bun, Node.js
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: hono
  category: backend
  runtime: multi
  platform: edge
  tags: [hono, middleware, edge, authentication, rate-limiting, context]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Hono Middleware Patterns

## When to use this skill

Use this skill when implementing middleware in Hono applications for cross-cutting concerns like authentication, logging, rate limiting, and request processing.

**Primary Use Cases:**
- Building reusable middleware for Hono APIs
- Implementing authentication and authorization layers
- Adding logging, timing, and observability
- Rate limiting and request validation
- Managing typed context variables

**Trigger Keywords:**
Hono middleware, custom middleware, Hono authentication, Hono rate limiting, context variables, middleware chain, edge middleware

**Related Skills:** `hono-edge-apis`, `hono-drizzle-edge-integration`, `rate-limiting-strategies`

## Prerequisites

### Required Packages
```bash
npm install hono
npm install -D typescript @types/node
```

## Instructions

### Step 1: Understanding Hono Middleware

```typescript
// Basic middleware structure
import { Hono, Context, Next } from 'hono';

const app = new Hono();

// Middleware function signature
const myMiddleware = async (c: Context, next: Next) => {
  // Before handler
  console.log('Before:', c.req.path);
  
  await next(); // Execute next middleware/handler
  
  // After handler
  console.log('After:', c.res.status);
};

// Apply middleware
app.use('*', myMiddleware);
```

### Step 2: Built-in Middleware

```typescript
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { secureHeaders } from 'hono/secure-headers';
import { compress } from 'hono/compress';
import { etag } from 'hono/etag';
import { timing } from 'hono/timing';

const app = new Hono();

// Logging
app.use('*', logger());

// CORS
app.use('/api/*', cors({
  origin: ['https://example.com', 'https://app.example.com'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['X-Request-Id'],
  credentials: true,
  maxAge: 86400
}));

// Security headers
app.use('*', secureHeaders({
  xFrameOptions: 'DENY',
  xXssProtection: '1; mode=block',
  strictTransportSecurity: 'max-age=31536000; includeSubDomains',
  contentSecurityPolicy: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'"]
  }
}));

// Compression
app.use('*', compress());

// ETag for caching
app.use('/static/*', etag());

// Server timing headers
app.use('*', timing());

// Pretty JSON in development
if (process.env.NODE_ENV === 'development') {
  app.use('*', prettyJSON());
}
```

### Step 3: Custom Authentication Middleware

```typescript
import { Hono, Context, Next } from 'hono';
import { HTTPException } from 'hono/http-exception';

// Type-safe context
type Variables = {
  user: {
    id: string;
    email: string;
    role: 'admin' | 'user';
  };
};

type Bindings = {
  JWT_SECRET: string;
  DATABASE_URL: string;
};

const app = new Hono<{ Variables: Variables; Bindings: Bindings }>();

// JWT Authentication middleware
const authMiddleware = async (c: Context<{ Variables: Variables; Bindings: Bindings }>, next: Next) => {
  const authHeader = c.req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new HTTPException(401, { message: 'Missing or invalid authorization header' });
  }
  
  const token = authHeader.slice(7);
  
  try {
    // Verify JWT (simplified - use proper JWT library)
    const payload = await verifyJWT(token, c.env.JWT_SECRET);
    
    c.set('user', {
      id: payload.sub,
      email: payload.email,
      role: payload.role
    });
    
    await next();
  } catch (error) {
    throw new HTTPException(401, { message: 'Invalid or expired token' });
  }
};

// API Key middleware
const apiKeyMiddleware = async (c: Context, next: Next) => {
  const apiKey = c.req.header('X-API-Key');
  
  if (!apiKey) {
    throw new HTTPException(401, { message: 'API key required' });
  }
  
  const isValid = await validateApiKey(apiKey);
  if (!isValid) {
    throw new HTTPException(403, { message: 'Invalid API key' });
  }
  
  await next();
};

// Apply to routes
app.use('/api/*', authMiddleware);
app.use('/webhook/*', apiKeyMiddleware);
```

### Step 4: Role-Based Authorization

```typescript
import { Context, Next } from 'hono';
import { HTTPException } from 'hono/http-exception';

type Role = 'admin' | 'user' | 'moderator';

// Factory function for role middleware
const requireRole = (...allowedRoles: Role[]) => {
  return async (c: Context<{ Variables: { user: { role: Role } } }>, next: Next) => {
    const user = c.get('user');
    
    if (!user) {
      throw new HTTPException(401, { message: 'Authentication required' });
    }
    
    if (!allowedRoles.includes(user.role)) {
      throw new HTTPException(403, { 
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}` 
      });
    }
    
    await next();
  };
};

// Apply to specific routes
app.delete('/api/users/:id', authMiddleware, requireRole('admin'), async (c) => {
  // Only admins can delete users
  const userId = c.req.param('id');
  return c.json({ deleted: userId });
});

app.get('/api/admin/*', authMiddleware, requireRole('admin', 'moderator'), async (c) => {
  // Admins and moderators only
  return c.json({ secret: 'data' });
});
```

### Step 5: Rate Limiting Middleware

```typescript
import { Context, Next } from 'hono';
import { HTTPException } from 'hono/http-exception';

interface RateLimitConfig {
  windowMs: number;
  max: number;
  keyGenerator?: (c: Context) => string;
}

// In-memory rate limiter (use Redis/KV for production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const rateLimit = (config: RateLimitConfig) => {
  const { windowMs, max } = config;
  
  return async (c: Context, next: Next) => {
    const key = config.keyGenerator?.(c) || 
                c.req.header('CF-Connecting-IP') || 
                c.req.header('X-Forwarded-For') || 
                'unknown';
    
    const now = Date.now();
    const record = rateLimitStore.get(key);
    
    if (!record || now > record.resetTime) {
      rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
    } else if (record.count >= max) {
      c.header('X-RateLimit-Limit', max.toString());
      c.header('X-RateLimit-Remaining', '0');
      c.header('X-RateLimit-Reset', record.resetTime.toString());
      c.header('Retry-After', Math.ceil((record.resetTime - now) / 1000).toString());
      
      throw new HTTPException(429, { message: 'Too many requests' });
    } else {
      record.count++;
    }
    
    const remaining = Math.max(0, max - (rateLimitStore.get(key)?.count || 0));
    c.header('X-RateLimit-Limit', max.toString());
    c.header('X-RateLimit-Remaining', remaining.toString());
    
    await next();
  };
};

// Apply rate limiting
app.use('/api/*', rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100
}));

// Stricter limit for auth endpoints
app.use('/auth/*', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  keyGenerator: (c) => c.req.header('CF-Connecting-IP') || 'unknown'
}));
```

### Step 6: Request Validation Middleware

```typescript
import { Context, Next } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

// Zod validation middleware
const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  password: z.string().min(8)
});

app.post(
  '/users',
  zValidator('json', createUserSchema, (result, c) => {
    if (!result.success) {
      return c.json({
        error: 'Validation failed',
        details: result.error.flatten()
      }, 400);
    }
  }),
  async (c) => {
    const data = c.req.valid('json');
    // data is fully typed
    return c.json({ user: data }, 201);
  }
);

// Query validation
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

app.get(
  '/users',
  zValidator('query', paginationSchema),
  async (c) => {
    const { page, limit } = c.req.valid('query');
    return c.json({ page, limit, users: [] });
  }
);
```

### Step 7: Request Timing and Logging

```typescript
import { Context, Next } from 'hono';

const requestTimer = async (c: Context, next: Next) => {
  const start = Date.now();
  const requestId = crypto.randomUUID();
  
  c.header('X-Request-Id', requestId);
  
  await next();
  
  const duration = Date.now() - start;
  c.header('X-Response-Time', `${duration}ms`);
  
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    requestId,
    method: c.req.method,
    path: c.req.path,
    status: c.res.status,
    duration,
    userAgent: c.req.header('User-Agent')
  }));
};

// Structured logger
const structuredLogger = async (c: Context, next: Next) => {
  const requestId = c.req.header('X-Request-Id') || crypto.randomUUID();
  
  c.set('requestId', requestId);
  c.set('log', (level: string, message: string, data?: object) => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      requestId,
      message,
      ...data
    }));
  });
  
  await next();
};

app.use('*', requestTimer);
app.use('*', structuredLogger);
```

## Examples

### Example 1: Composable Middleware Chain

```typescript
import { Hono, MiddlewareHandler } from 'hono';

// Compose multiple middleware
const compose = (...middleware: MiddlewareHandler[]): MiddlewareHandler => {
  return async (c, next) => {
    let index = -1;
    
    const dispatch = async (i: number): Promise<void> => {
      if (i <= index) {
        throw new Error('next() called multiple times');
      }
      index = i;
      
      const fn = i === middleware.length ? next : middleware[i];
      if (!fn) return;
      
      await fn(c, () => dispatch(i + 1));
    };
    
    await dispatch(0);
  };
};

// Create middleware stack
const apiMiddleware = compose(
  requestTimer,
  authMiddleware,
  rateLimit({ windowMs: 60000, max: 100 })
);

app.use('/api/*', apiMiddleware);
```

### Example 2: Error Handling Middleware

```typescript
import { Context, Next } from 'hono';
import { HTTPException } from 'hono/http-exception';

const errorHandler = async (c: Context, next: Next) => {
  try {
    await next();
  } catch (error) {
    if (error instanceof HTTPException) {
      return c.json({
        error: error.message,
        status: error.status
      }, error.status);
    }
    
    console.error('Unhandled error:', error);
    
    return c.json({
      error: 'Internal server error',
      status: 500
    }, 500);
  }
};

// Global error handling
app.use('*', errorHandler);

// Custom error handler
app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message }, err.status);
  }
  
  console.error(err);
  return c.json({ error: 'Internal Server Error' }, 500);
});
```

### Example 3: Caching Middleware

```typescript
import { Context, Next } from 'hono';

type CacheOptions = {
  maxAge: number;
  staleWhileRevalidate?: number;
};

const cacheMiddleware = (options: CacheOptions) => {
  return async (c: Context, next: Next) => {
    // Skip cache for non-GET requests
    if (c.req.method !== 'GET') {
      await next();
      return;
    }
    
    const cacheKey = c.req.url;
    const cache = await caches.open('api-cache');
    const cachedResponse = await cache.match(cacheKey);
    
    if (cachedResponse) {
      // Return cached response
      return cachedResponse.clone();
    }
    
    await next();
    
    // Cache successful responses
    if (c.res.status === 200) {
      const response = c.res.clone();
      response.headers.set('Cache-Control', 
        `public, max-age=${options.maxAge}${options.staleWhileRevalidate ? `, stale-while-revalidate=${options.staleWhileRevalidate}` : ''}`
      );
      
      c.executionCtx?.waitUntil(cache.put(cacheKey, response));
    }
  };
};

app.use('/api/products/*', cacheMiddleware({ maxAge: 300, staleWhileRevalidate: 60 }));
```

## Edge Cases

### Case 1: Middleware Order Matters

```typescript
// Wrong order - auth runs before logging
app.use('*', authMiddleware);
app.use('*', loggingMiddleware);

// Correct order - log all requests, then authenticate
app.use('*', loggingMiddleware);
app.use('/api/*', authMiddleware);
```

### Case 2: Async Context Loss

```typescript
// Be careful with async operations
const middleware = async (c: Context, next: Next) => {
  // Store context data before async operations
  const userId = c.get('userId');
  
  await someAsyncOperation();
  
  // Context is still available
  console.log(userId);
  
  await next();
};
```

### Case 3: Multiple Response Prevention

```typescript
const middleware = async (c: Context, next: Next) => {
  if (someCondition) {
    return c.json({ error: 'Failed' }, 400);
    // Do NOT call next() after returning response
  }
  
  await next(); // Only call if not returning early
};
```

## Troubleshooting

### Issue 1: Middleware Not Executing

**Symptoms**: Middleware seems to be skipped

**Solution**: Check route pattern matching
```typescript
// This won't match /api/users
app.use('/api', middleware);

// This matches /api and all sub-routes
app.use('/api/*', middleware);

// This matches everything
app.use('*', middleware);
```

### Issue 2: Context Variables Undefined

**Solution**: Ensure proper type definitions
```typescript
type Variables = { user: User };
const app = new Hono<{ Variables: Variables }>();

// Now c.get('user') returns User | undefined
// Use c.get('user')! only when certain it's set
```

### Issue 3: Response Headers Not Set

**Solution**: Set headers before returning response
```typescript
// Wrong - headers set after response
await next();
c.header('X-Custom', 'value'); // May not work

// Correct - headers set before next()
c.header('X-Custom', 'value');
await next();
```

## Best Practices

1. **Order Middleware Correctly**: Logging first, then auth, then route-specific
2. **Type Your Context**: Define Variables and Bindings types
3. **Handle Errors Gracefully**: Use HTTPException for controlled errors
4. **Keep Middleware Focused**: Single responsibility per middleware
5. **Use Factory Functions**: Parameterize middleware with config
6. **Always Call next()**: Unless returning a response early

## Success Criteria

- [ ] Middleware chain executes in correct order
- [ ] Context variables are properly typed
- [ ] Error handling is consistent
- [ ] Rate limiting is applied to sensitive routes
- [ ] Authentication middleware secures protected routes
- [ ] Logging captures all request/response data

## References

- [Hono Middleware Documentation](https://hono.dev/api/middleware)
- [Hono Built-in Middleware](https://hono.dev/middleware/builtin)
- [Hono Context API](https://hono.dev/api/context)
