---
name: prisma-client-patterns
description: Prisma Client usage patterns for database operations. Covers queries, relations, transactions, raw queries, and middleware. Use when working with Prisma ORM in production applications.
license: Apache-2.0
compatibility: Prisma 5.x+, TypeScript 5+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: database
  tags: [prisma, orm, database, typescript, queries]
allowed-tools: Bash(npm:*) Read Write
---

# Prisma Client Patterns

## When to use this skill

Use when implementing database operations with Prisma Client in production applications.

**Primary Use Cases:**
- CRUD operations with type safety
- Complex queries with relations
- Transaction management
- Query optimization

**Trigger Keywords:** Prisma Client, Prisma query, Prisma findMany, Prisma relations, Prisma transaction

## Prerequisites

```bash
npm install @prisma/client
npm install -D prisma
npx prisma generate
```

## Instructions

### Step 1: Client Setup

```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error']
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

### Step 2: Basic CRUD

```typescript
import { prisma } from './lib/prisma';

// Create
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    name: 'John'
  }
});

// Read
const user = await prisma.user.findUnique({ where: { id: 'uuid' } });
const users = await prisma.user.findMany({ where: { status: 'active' } });

// Update
const updated = await prisma.user.update({
  where: { id: 'uuid' },
  data: { name: 'Updated' }
});

// Delete
await prisma.user.delete({ where: { id: 'uuid' } });
```

### Step 3: Filtering and Pagination

```typescript
const users = await prisma.user.findMany({
  where: {
    AND: [
      { status: 'active' },
      { role: { in: ['admin', 'moderator'] } },
      { name: { contains: 'john', mode: 'insensitive' } }
    ]
  },
  orderBy: { createdAt: 'desc' },
  skip: 20,
  take: 10
});
```

### Step 4: Relations

```typescript
// Include related data
const userWithPosts = await prisma.user.findUnique({
  where: { id: 'uuid' },
  include: {
    posts: { where: { published: true }, orderBy: { createdAt: 'desc' } },
    profile: true
  }
});

// Select specific fields
const userNames = await prisma.user.findMany({
  select: { id: true, name: true, email: true }
});

// Nested create
const newUser = await prisma.user.create({
  data: {
    email: 'user@example.com',
    name: 'John',
    posts: {
      create: [
        { title: 'First Post', content: 'Hello!' }
      ]
    }
  }
});
```

### Step 5: Transactions

```typescript
// Interactive transaction
const result = await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({ data: { email: 'a@b.com', name: 'A' } });
  const post = await tx.post.create({ data: { title: 'Hi', authorId: user.id } });
  return { user, post };
});

// Batch transaction
const [users, posts] = await prisma.$transaction([
  prisma.user.findMany(),
  prisma.post.findMany()
]);
```

### Step 6: Aggregations

```typescript
// Count
const count = await prisma.user.count({ where: { status: 'active' } });

// Aggregate
const stats = await prisma.order.aggregate({
  _sum: { total: true },
  _avg: { total: true },
  _count: { id: true }
});

// Group by
const postsByAuthor = await prisma.post.groupBy({
  by: ['authorId'],
  _count: { id: true },
  having: { id: { _count: { gt: 5 } } }
});
```

### Step 7: Middleware

```typescript
// Logging middleware
prisma.$use(async (params, next) => {
  const start = Date.now();
  const result = await next(params);
  console.log(`${params.model}.${params.action} took ${Date.now() - start}ms`);
  return result;
});

// Soft delete middleware
prisma.$use(async (params, next) => {
  if (params.model === 'User' && params.action === 'delete') {
    params.action = 'update';
    params.args.data = { deletedAt: new Date() };
  }
  return next(params);
});
```

## Best Practices

1. **Singleton client** - Reuse client instance
2. **Select only needed fields** - Use select to reduce payload
3. **Use transactions** - For related operations
4. **Index queries** - Ensure WHERE columns are indexed

## Success Criteria

- [ ] Client is singleton in development
- [ ] Relations loaded correctly
- [ ] Transactions used for multi-step operations
- [ ] Queries return expected data

## References

- [Prisma Client](https://www.prisma.io/docs/concepts/components/prisma-client)
- [Prisma CRUD](https://www.prisma.io/docs/concepts/components/prisma-client/crud)
