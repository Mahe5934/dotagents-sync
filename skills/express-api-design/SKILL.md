---
name: express-api-design
description: Design REST APIs with Express.js. Covers routing, controller patterns, middleware chains, and project structure. Use when building Node.js APIs with Express.
license: Apache-2.0
compatibility: Express 4.x+, Node.js 18+, TypeScript 5+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: express
  category: backend
  runtime: nodejs
  platform: multi
  tags: [express, api, rest, nodejs, typescript, middleware]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Express API Design

## When to use this skill

Use this skill when building REST APIs with Express.js, the most widely-used Node.js web framework with extensive ecosystem support.

**Primary Use Cases:**
- Building traditional REST APIs
- Projects requiring extensive middleware ecosystem
- Teams familiar with Express patterns
- Applications needing maximum library compatibility

**Trigger Keywords:**
Express, Express.js, REST API, router, middleware, controller, Node.js API

## Prerequisites

### Required Packages
```bash
npm install express
npm install -D typescript @types/express @types/node tsx
```

## Instructions

### Step 1: Project Structure

```
src/
├── app.ts           # Express app setup
├── server.ts        # Server entry point
├── routes/          # Route definitions
│   ├── index.ts
│   └── users.routes.ts
├── controllers/     # Request handlers
│   └── users.controller.ts
├── services/        # Business logic
│   └── users.service.ts
├── middleware/      # Custom middleware
│   ├── errorHandler.ts
│   └── validateRequest.ts
├── types/           # TypeScript types
│   └── express.d.ts
└── utils/           # Utilities
    └── asyncHandler.ts
```

### Step 2: App Setup with TypeScript

```typescript
// src/app.ts
import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

export function createApp(): Application {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors());

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Routes
  app.use('/api/v1', routes);

  // Error handling (must be last)
  app.use(errorHandler);

  return app;
}
```

### Step 3: Router Organization

```typescript
// src/routes/index.ts
import { Router } from 'express';
import usersRouter from './users.routes.js';
import productsRouter from './products.routes.js';

const router = Router();

router.use('/users', usersRouter);
router.use('/products', productsRouter);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
```

```typescript
// src/routes/users.routes.ts
import { Router } from 'express';
import { UsersController } from '../controllers/users.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createUserSchema, updateUserSchema } from '../schemas/user.schema.js';

const router = Router();
const controller = new UsersController();

router.get('/', controller.list);
router.get('/:id', controller.get);
router.post('/', validateRequest(createUserSchema), controller.create);
router.patch('/:id', validateRequest(updateUserSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
```

### Step 4: Controller Pattern

```typescript
// src/controllers/users.controller.ts
import { Request, Response, NextFunction } from 'express';
import { UsersService } from '../services/users.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export class UsersController {
  private service = new UsersService();

  list = asyncHandler(async (req: Request, res: Response) => {
    const { limit = 10, offset = 0 } = req.query;
    const result = await this.service.findAll({
      limit: Number(limit),
      offset: Number(offset)
    });
    res.json(result);
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.service.findById(req.params.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.service.create(req.body);
    res.status(201).json(user);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.service.update(req.params.id, req.body);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await this.service.delete(req.params.id);
    res.status(204).send();
  });
}
```

### Step 5: Async Handler Utility

```typescript
// src/utils/asyncHandler.ts
import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

export function asyncHandler(fn: AsyncRequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
```

### Step 6: Error Handling Middleware

```typescript
// src/middleware/errorHandler.ts
import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';

interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler: ErrorRequestHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log error
  console.error(`[${req.method}] ${req.path} - ${statusCode}: ${message}`);

  res.status(statusCode).json({
    error: {
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};
```

## Examples

### Example 1: Validation Middleware with Zod

```typescript
// src/middleware/validateRequest.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export function validateRequest(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: 'Validation Error',
          details: error.errors
        });
        return;
      }
      next(error);
    }
  };
}
```

### Example 2: Rate Limiting and Security

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: { error: 'Too many requests' }
});

app.use('/api', limiter);
```

## Edge Cases

### Case 1: Handling Large Request Bodies

```typescript
app.use(express.json({ limit: '10mb' }));
```

### Case 2: Graceful Shutdown

```typescript
const server = app.listen(port, () => {});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
```

## Troubleshooting

### Issue 1: Async Errors Not Caught

**Solution**: Always use asyncHandler wrapper or express-async-errors.

### Issue 2: CORS Errors in Development

**Solution**: Configure CORS properly.
```typescript
app.use(cors({ origin: 'http://localhost:3001', credentials: true }));
```

## Best Practices

1. **Use async/await with error handling wrapper**
2. **Separate routes, controllers, and services**
3. **Validate input with middleware**
4. **Use proper HTTP status codes**
5. **Implement centralized error handling**

## Success Criteria

- [ ] Clean separation of concerns
- [ ] All async handlers wrapped
- [ ] Centralized error handling
- [ ] Input validation on all POST/PATCH
- [ ] Proper TypeScript types

## References

- [Express Documentation](https://expressjs.com/)
- [Express Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
