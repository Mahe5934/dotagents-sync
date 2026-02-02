---
name: fastify-api-design
description: Build high-performance REST APIs with Fastify. Covers route organization, schema validation, hooks, serialization, and performance optimization. Use when building Node.js APIs that need speed and type safety.
license: Apache-2.0
compatibility: Fastify 4.x+, Node.js 18+, TypeScript 5+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: fastify
  category: backend
  runtime: nodejs
  platform: multi
  tags: [fastify, api, rest, nodejs, typescript, performance]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Fastify API Design

## When to use this skill

Use this skill when building high-performance REST APIs with Fastify that require schema validation, type safety, and optimal throughput.

**Primary Use Cases:**
- Building production REST APIs
- High-throughput microservices
- APIs requiring strict schema validation
- TypeScript-first backend development

**Trigger Keywords:**
Fastify, REST API, route, schema, validation, hooks, serialization, Node.js API, high performance API

## Prerequisites

### Required Packages
```bash
npm install fastify @fastify/type-provider-typebox @sinclair/typebox
npm install -D typescript @types/node
```

## Instructions

### Step 1: Project Setup with TypeScript

```typescript
// src/app.ts
import Fastify from 'fastify';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';

export function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport: process.env.NODE_ENV === 'development'
        ? { target: 'pino-pretty' }
        : undefined
    }
  }).withTypeProvider<TypeBoxTypeProvider>();

  return app;
}

// src/server.ts
import { buildApp } from './app.js';

const app = buildApp();

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3000', 10);
    await app.listen({ port, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
```

### Step 2: Schema-First Route Design

```typescript
// src/schemas/user.schema.ts
import { Type, Static } from '@sinclair/typebox';

export const UserSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  email: Type.String({ format: 'email' }),
  name: Type.String({ minLength: 1, maxLength: 100 }),
  createdAt: Type.String({ format: 'date-time' })
});

export const CreateUserSchema = Type.Object({
  email: Type.String({ format: 'email' }),
  name: Type.String({ minLength: 1, maxLength: 100 }),
  password: Type.String({ minLength: 8 })
});

export const UserParamsSchema = Type.Object({
  id: Type.String({ format: 'uuid' })
});

export const UserQuerySchema = Type.Object({
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 })),
  offset: Type.Optional(Type.Integer({ minimum: 0, default: 0 }))
});

export type User = Static<typeof UserSchema>;
export type CreateUser = Static<typeof CreateUserSchema>;
export type UserParams = Static<typeof UserParamsSchema>;
export type UserQuery = Static<typeof UserQuerySchema>;
```

### Step 3: Route Organization

```typescript
// src/routes/users/index.ts
import { FastifyPluginAsync } from 'fastify';
import { Type } from '@sinclair/typebox';
import {
  UserSchema,
  CreateUserSchema,
  UserParamsSchema,
  UserQuerySchema
} from '../../schemas/user.schema.js';

const usersRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /users
  fastify.get('/', {
    schema: {
      querystring: UserQuerySchema,
      response: {
        200: Type.Object({
          users: Type.Array(UserSchema),
          total: Type.Integer()
        })
      }
    }
  }, async (request, reply) => {
    const { limit, offset } = request.query;
    // Fetch users from database
    return { users: [], total: 0 };
  });

  // GET /users/:id
  fastify.get('/:id', {
    schema: {
      params: UserParamsSchema,
      response: {
        200: UserSchema,
        404: Type.Object({ message: Type.String() })
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    // Fetch user by ID
    return reply.notFound('User not found');
  });

  // POST /users
  fastify.post('/', {
    schema: {
      body: CreateUserSchema,
      response: {
        201: UserSchema
      }
    }
  }, async (request, reply) => {
    const userData = request.body;
    // Create user
    reply.status(201);
    return { id: 'uuid', ...userData, createdAt: new Date().toISOString() };
  });
};

export default usersRoutes;
```

### Step 4: Register Routes with Prefixes

```typescript
// src/app.ts (updated)
import Fastify from 'fastify';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import usersRoutes from './routes/users/index.js';
import healthRoutes from './routes/health/index.js';

export function buildApp() {
  const app = Fastify({
    logger: true
  }).withTypeProvider<TypeBoxTypeProvider>();

  // Register routes with prefixes
  app.register(healthRoutes, { prefix: '/health' });
  app.register(usersRoutes, { prefix: '/api/v1/users' });

  return app;
}
```

### Step 5: Response Serialization

```typescript
// src/routes/users/index.ts
fastify.get('/:id', {
  schema: {
    params: UserParamsSchema,
    response: {
      200: Type.Object({
        id: Type.String(),
        email: Type.String(),
        name: Type.String()
        // Note: password is NOT included - automatic filtering
      })
    }
  }
}, async (request) => {
  // Even if handler returns password, it won't be in response
  return {
    id: '123',
    email: 'user@example.com',
    name: 'John',
    password: 'secret123' // This will be stripped!
  };
});
```

## Examples

### Example 1: CRUD API with Validation

```typescript
// Complete CRUD routes for a resource
import { FastifyPluginAsync } from 'fastify';
import { Type } from '@sinclair/typebox';

const productsRoutes: FastifyPluginAsync = async (fastify) => {
  const ProductSchema = Type.Object({
    id: Type.String(),
    name: Type.String(),
    price: Type.Number({ minimum: 0 }),
    stock: Type.Integer({ minimum: 0 })
  });

  const CreateProductSchema = Type.Omit(ProductSchema, ['id']);
  const UpdateProductSchema = Type.Partial(CreateProductSchema);

  // List
  fastify.get('/', {
    schema: { response: { 200: Type.Array(ProductSchema) } }
  }, async () => []);

  // Get
  fastify.get('/:id', {
    schema: {
      params: Type.Object({ id: Type.String() }),
      response: { 200: ProductSchema }
    }
  }, async (req) => ({ id: req.params.id, name: '', price: 0, stock: 0 }));

  // Create
  fastify.post('/', {
    schema: {
      body: CreateProductSchema,
      response: { 201: ProductSchema }
    }
  }, async (req, reply) => {
    reply.status(201);
    return { id: 'new-id', ...req.body };
  });

  // Update
  fastify.patch('/:id', {
    schema: {
      params: Type.Object({ id: Type.String() }),
      body: UpdateProductSchema,
      response: { 200: ProductSchema }
    }
  }, async (req) => ({ id: req.params.id, name: '', price: 0, stock: 0, ...req.body }));

  // Delete
  fastify.delete('/:id', {
    schema: {
      params: Type.Object({ id: Type.String() }),
      response: { 204: Type.Null() }
    }
  }, async (req, reply) => {
    reply.status(204);
  });
};

export default productsRoutes;
```

### Example 2: Route with Authentication Hook

```typescript
fastify.get('/profile', {
  preHandler: [fastify.authenticate], // Custom hook
  schema: {
    response: { 200: UserSchema }
  }
}, async (request) => {
  return request.user;
});
```

## Edge Cases

### Case 1: Large Response Payloads

```typescript
// Use streaming for large responses
fastify.get('/export', async (request, reply) => {
  const stream = createReadStream('./large-file.json');
  reply.type('application/json');
  return reply.send(stream);
});
```

### Case 2: Optional Query Parameters

```typescript
const QuerySchema = Type.Object({
  search: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1 }))
});

// Access with defaults applied
const { search, page } = request.query; // page = 1 if not provided
```

## Troubleshooting

### Issue 1: Schema Validation Errors Not Descriptive

**Solution**: Customize error handler.
```typescript
app.setErrorHandler((error, request, reply) => {
  if (error.validation) {
    reply.status(400).send({
      error: 'Validation Error',
      details: error.validation
    });
    return;
  }
  reply.send(error);
});
```

### Issue 2: Slow Startup Time

**Solution**: Use schema compilation caching.
```typescript
const app = Fastify({
  ajv: {
    customOptions: {
      removeAdditional: 'all',
      coerceTypes: true,
      useDefaults: true
    }
  }
});
```

## Best Practices

### 1. Schema-First Development
Define schemas before handlers for type safety and documentation.

### 2. Route Organization
Group routes by resource in separate files.

### 3. Proper Status Codes
```typescript
reply.status(201); // Created
reply.status(204); // No Content
reply.status(404); // Not Found
```

### 4. Version Your API
```typescript
app.register(routes, { prefix: '/api/v1' });
```

## Success Criteria

- [ ] All routes have schema validation
- [ ] Response schemas filter sensitive data
- [ ] Routes organized by resource
- [ ] Proper HTTP status codes used
- [ ] TypeScript types inferred from schemas

## References

- [Fastify Documentation](https://www.fastify.io/docs/latest/)
- [TypeBox Schema Builder](https://github.com/sinclairzx81/typebox)
- [Fastify Type Providers](https://www.fastify.io/docs/latest/Reference/Type-Providers/)
