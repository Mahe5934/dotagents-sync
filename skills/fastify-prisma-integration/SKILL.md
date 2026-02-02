---
name: fastify-prisma-integration
description: Integrate Prisma ORM with Fastify for high-performance database access. Covers connection management, plugin patterns, and request context. Use when building Fastify APIs with Prisma for type-safe database operations.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Fastify 4+, Prisma 5+, Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: fastify
  category: integration
  runtime: nodejs
  platform: multi
  tags: [fastify, prisma, database, orm, integration]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# Fastify Prisma Integration

## When to use this skill

Use this skill when integrating Prisma ORM with Fastify for database operations.

**Primary Use Cases:**
- Fastify APIs with database access
- Type-safe database queries
- Connection pooling in production

**Trigger Keywords**: 
Fastify Prisma, Prisma plugin, Fastify database, Prisma integration

---

## Prerequisites

```bash
npm install fastify @prisma/client
npm install prisma --save-dev
npx prisma init
```

---

## Instructions

### Step 1: Create Prisma Plugin

```typescript
// plugins/prisma.ts
import fp from 'fastify-plugin';
import { PrismaClient } from '@prisma/client';
import { FastifyPluginAsync } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

const prismaPlugin: FastifyPluginAsync = async (fastify) => {
  const prisma = new PrismaClient({
    log: fastify.config.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn'] 
      : ['error']
  });

  await prisma.$connect();

  fastify.decorate('prisma', prisma);

  fastify.addHook('onClose', async (server) => {
    await server.prisma.$disconnect();
  });
};

export default fp(prismaPlugin, { name: 'prisma' });
```

### Step 2: Register Plugin

```typescript
// app.ts
import Fastify from 'fastify';
import prismaPlugin from './plugins/prisma';

const fastify = Fastify({ logger: true });

await fastify.register(prismaPlugin);

fastify.get('/users', async (request, reply) => {
  const users = await fastify.prisma.user.findMany();
  return users;
});

fastify.get('/users/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const user = await fastify.prisma.user.findUnique({
    where: { id }
  });
  
  if (!user) {
    return reply.code(404).send({ error: 'User not found' });
  }
  
  return user;
});

await fastify.listen({ port: 3000 });
```

### Step 3: Use in Route Handlers

```typescript
// routes/users.ts
import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const createUserSchema = z.object({
  name: z.string(),
  email: z.string().email()
});

const userRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/users', async (request, reply) => {
    const body = createUserSchema.parse(request.body);
    
    const user = await fastify.prisma.user.create({
      data: body
    });
    
    return reply.code(201).send(user);
  });

  fastify.delete('/users/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    
    await fastify.prisma.user.delete({ where: { id } });
    return reply.code(204).send();
  });
};

export default userRoutes;
```

---

## Examples

### Example 1: Transaction Support

```typescript
fastify.post('/orders', async (request, reply) => {
  const result = await fastify.prisma.$transaction(async (tx) => {
    const order = await tx.order.create({ data: { userId: '...' } });
    
    await tx.inventory.update({
      where: { productId: '...' },
      data: { quantity: { decrement: 1 } }
    });
    
    return order;
  });
  
  return result;
});
```

---

## Troubleshooting

### Issue: Connection Not Closing

Ensure `onClose` hook calls `$disconnect()`.

### Issue: Type Errors

Regenerate Prisma client: `npx prisma generate`.

---

## Success Criteria

- [ ] Prisma client available via `fastify.prisma`
- [ ] Connection closes on server shutdown
- [ ] Queries execute successfully
- [ ] Types are inferred correctly

---

## References

- [Prisma Documentation](https://www.prisma.io/docs)
- [fastify-api-design](../fastify-api-design/SKILL.md)
