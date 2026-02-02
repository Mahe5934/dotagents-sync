---
name: fastify-plugins-lifecycle
description: Master Fastify plugin architecture and lifecycle hooks. Covers plugin encapsulation, decorators, and dependency injection patterns. Use when building modular Fastify applications.
license: Apache-2.0
compatibility: Fastify 4.x+, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: fastify
  category: backend
  runtime: nodejs
  platform: multi
  tags: [fastify, plugins, lifecycle, decorators, hooks]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Fastify Plugins Lifecycle

## When to use this skill

Use this skill when building modular Fastify applications that need proper plugin encapsulation, lifecycle management, and dependency injection.

**Primary Use Cases:**
- Building reusable plugin modules
- Managing plugin dependencies
- Implementing decorators for shared services
- Understanding lifecycle hooks

**Trigger Keywords:**
Fastify plugins, Fastify lifecycle, decorators, encapsulation, plugin hooks, onRequest, preHandler

## Prerequisites

```bash
npm install fastify
```

## Instructions

### Step 1: Plugin Structure

```typescript
// plugins/database.ts
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

interface DatabaseOptions {
  connectionString: string;
}

const databasePlugin: FastifyPluginAsync<DatabaseOptions> = async (fastify, opts) => {
  const db = await createConnection(opts.connectionString);
  
  // Decorate fastify instance
  fastify.decorate('db', db);
  
  // Cleanup on close
  fastify.addHook('onClose', async () => {
    await db.close();
  });
};

// Use fp() to break encapsulation when needed
export default fp(databasePlugin, {
  name: 'database',
  dependencies: [] // List required plugins
});
```

### Step 2: Lifecycle Hooks

```typescript
// Execution order:
// 1. onRequest - first to run
// 2. preParsing - before body parsing
// 3. preValidation - before schema validation
// 4. preHandler - before route handler
// 5. (route handler executes)
// 6. preSerialization - before response serialization
// 7. onSend - before sending response
// 8. onResponse - after response sent

fastify.addHook('onRequest', async (request, reply) => {
  request.startTime = Date.now();
});

fastify.addHook('preHandler', async (request, reply) => {
  // Check authentication, set user, etc.
  if (!request.headers.authorization) {
    reply.status(401).send({ error: 'Unauthorized' });
  }
});

fastify.addHook('onResponse', async (request, reply) => {
  const duration = Date.now() - request.startTime;
  fastify.log.info({ duration }, 'Request completed');
});
```

### Step 3: Decorators

```typescript
// Request decorator
fastify.decorateRequest('user', null);
fastify.addHook('preHandler', async (request) => {
  request.user = await getUserFromToken(request.headers.authorization);
});

// Reply decorator
fastify.decorateReply('notFound', function(message: string) {
  this.status(404).send({ error: message });
});

// Fastify instance decorator
fastify.decorate('config', {
  apiVersion: '1.0.0',
  environment: process.env.NODE_ENV
});
```

### Step 4: Plugin Encapsulation

```typescript
// Encapsulated plugin (default)
// Changes don't affect parent/sibling scopes
const routesPlugin: FastifyPluginAsync = async (fastify) => {
  // This decorator is only available in this scope
  fastify.decorate('localService', new LocalService());
  
  fastify.get('/', async () => {
    return fastify.localService.getData();
  });
};

// Shared plugin (breaks encapsulation)
import fp from 'fastify-plugin';

const sharedPlugin: FastifyPluginAsync = async (fastify) => {
  // This decorator is available everywhere
  fastify.decorate('sharedService', new SharedService());
};

export default fp(sharedPlugin, { name: 'shared' });
```

### Step 5: Plugin Dependencies

```typescript
import fp from 'fastify-plugin';

const userPlugin: FastifyPluginAsync = async (fastify) => {
  // Requires database plugin to be registered first
  fastify.get('/users', async () => {
    return fastify.db.query('SELECT * FROM users');
  });
};

export default fp(userPlugin, {
  name: 'user-routes',
  dependencies: ['database'] // Must match plugin name
});
```

## Examples

### Example 1: Auth Plugin

```typescript
// plugins/auth.ts
import fp from 'fastify-plugin';
import { FastifyPluginAsync, FastifyRequest } from 'fastify';

declare module 'fastify' {
  interface FastifyRequest {
    user: { id: string; email: string } | null;
  }
  interface FastifyInstance {
    authenticate: (request: FastifyRequest) => Promise<void>;
  }
}

const authPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorateRequest('user', null);
  
  fastify.decorate('authenticate', async (request: FastifyRequest) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new Error('No token');
    
    request.user = await verifyToken(token);
  });
};

export default fp(authPlugin, { name: 'auth' });
```

### Example 2: Rate Limiting Hook

```typescript
const rateLimiter = new Map<string, number[]>();

fastify.addHook('onRequest', async (request, reply) => {
  const ip = request.ip;
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxRequests = 100;
  
  const requests = rateLimiter.get(ip) || [];
  const recent = requests.filter(t => t > now - windowMs);
  
  if (recent.length >= maxRequests) {
    reply.status(429).send({ error: 'Too Many Requests' });
    return;
  }
  
  recent.push(now);
  rateLimiter.set(ip, recent);
});
```

## Edge Cases

### Case 1: Async Plugin Registration

```typescript
// Plugins are registered in order
await fastify.register(databasePlugin);
await fastify.register(cachePlugin);
await fastify.register(routesPlugin); // Can use both db and cache
```

### Case 2: Scope Isolation

```typescript
fastify.register(async (scope) => {
  // This is isolated
  scope.addHook('preHandler', scopedMiddleware);
  scope.register(routes);
});
```

## Troubleshooting

### Issue: Decorator Not Found

**Solution**: Ensure plugin using `fp()` is registered before dependent plugins.

### Issue: Hook Runs Multiple Times

**Solution**: Check if plugin is registered multiple times or in multiple scopes.

## Best Practices

1. **Use fp() for shared plugins** - Services, database connections
2. **Don't use fp() for routes** - Keep routes encapsulated
3. **Declare TypeScript augmentations** - For type-safe decorators
4. **Clean up in onClose** - Close connections, clear intervals

## Success Criteria

- [ ] Plugins properly encapsulated
- [ ] Lifecycle hooks in correct order
- [ ] Decorators typed with augmentation
- [ ] Dependencies declared
- [ ] Cleanup in onClose hook

## References

- [Fastify Plugins](https://www.fastify.io/docs/latest/Reference/Plugins/)
- [Fastify Lifecycle](https://www.fastify.io/docs/latest/Reference/Lifecycle/)
