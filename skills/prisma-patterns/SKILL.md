---
name: prisma-patterns
description: Prisma ORM patterns for database access. Covers schema design, queries, relations, and migrations. Use when building applications with Prisma.
license: Apache-2.0
compatibility: Prisma 5.x+, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: prisma
  category: database
  runtime: nodejs
  platform: multi
  tags: [prisma, orm, database, typescript, schema]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Prisma Patterns

## When to use this skill

Use this skill when building applications with Prisma ORM for type-safe database access.

**Trigger Keywords:**
Prisma ORM, Prisma schema, Prisma queries, Prisma migrations, Prisma relations

## Prerequisites

```bash
npm install prisma @prisma/client
npx prisma init
```

## Instructions

### Step 1: Schema Definition

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  role      Role     @default(USER)
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        String   @id @default(uuid())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  authorId  String
  tags      Tag[]
  createdAt DateTime @default(now())
}

model Tag {
  id    String @id @default(uuid())
  name  String @unique
  posts Post[]
}

enum Role {
  USER
  ADMIN
}
```

### Step 2: Client Setup

```typescript
// src/db.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query'] : []
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

### Step 3: CRUD Operations

```typescript
import { prisma } from './db';

// Create
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    name: 'User'
  }
});

// Read
const users = await prisma.user.findMany();
const user = await prisma.user.findUnique({ where: { email } });
const user = await prisma.user.findFirst({ where: { role: 'ADMIN' } });

// Update
await prisma.user.update({
  where: { id },
  data: { name: 'New Name' }
});

// Delete
await prisma.user.delete({ where: { id } });
```

### Step 4: Relations

```typescript
// Include relations
const userWithPosts = await prisma.user.findUnique({
  where: { id },
  include: { posts: true }
});

// Select specific fields
const userEmails = await prisma.user.findMany({
  select: { email: true, name: true }
});

// Nested create
const user = await prisma.user.create({
  data: {
    email: 'author@example.com',
    name: 'Author',
    posts: {
      create: [
        { title: 'First Post' },
        { title: 'Second Post' }
      ]
    }
  }
});
```

### Step 5: Migrations

```bash
# Create migration
npx prisma migrate dev --name init

# Deploy to production
npx prisma migrate deploy

# Generate client
npx prisma generate
```

## Examples

### Example 1: Repository Pattern

```typescript
import { prisma } from './db';
import { User, Prisma } from '@prisma/client';

export const userRepository = {
  findById: (id: string) =>
    prisma.user.findUnique({ where: { id } }),

  findByEmail: (email: string) =>
    prisma.user.findUnique({ where: { email } }),

  create: (data: Prisma.UserCreateInput) =>
    prisma.user.create({ data }),

  update: (id: string, data: Prisma.UserUpdateInput) =>
    prisma.user.update({ where: { id }, data }),

  delete: (id: string) =>
    prisma.user.delete({ where: { id } })
};
```

### Example 2: Transactions

```typescript
const [user, post] = await prisma.$transaction([
  prisma.user.create({ data: userData }),
  prisma.post.create({ data: postData })
]);

// Interactive transaction
await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({ data: userData });
  await tx.post.create({ data: { ...postData, authorId: user.id } });
});
```

### Example 3: Filtering and Pagination

```typescript
import { prisma } from './db';

async function getUsers({
  search,
  role,
  page = 1,
  limit = 10,
}: {
  search?: string;
  role?: 'USER' | 'ADMIN';
  page?: number;
  limit?: number;
}) {
  const where = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(role && { role }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, pages: Math.ceil(total / limit) };
}
```

---

## Edge Cases

### Case 1: Handling Unique Constraint Violations

```typescript
import { Prisma } from '@prisma/client';

async function createUser(email: string, name: string) {
  try {
    return await prisma.user.create({ data: { email, name } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new Error('Email already exists');
      }
    }
    throw error;
  }
}
```

### Case 2: Soft Deletes

```typescript
// Add deletedAt to schema
model User {
  // ...
  deletedAt DateTime?
}

// Soft delete middleware
prisma.$use(async (params, next) => {
  if (params.model === 'User') {
    if (params.action === 'delete') {
      params.action = 'update';
      params.args['data'] = { deletedAt: new Date() };
    }
    if (params.action === 'findMany' || params.action === 'findFirst') {
      params.args.where = { ...params.args.where, deletedAt: null };
    }
  }
  return next(params);
});
```

### Case 3: Optimistic Concurrency

```typescript
// Add version field to schema
model Post {
  // ...
  version Int @default(0)
}

async function updatePost(id: string, data: any, expectedVersion: number) {
  const result = await prisma.post.updateMany({
    where: { id, version: expectedVersion },
    data: { ...data, version: { increment: 1 } },
  });

  if (result.count === 0) {
    throw new Error('Concurrent modification detected');
  }
}
```

---

## Troubleshooting

### Issue 1: Connection Pool Exhaustion

**Symptom**: "Too many connections" error in serverless

**Solution**: Use connection pooling or PgBouncer:

```typescript
// For serverless
const prisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DATABASE_URL + '?connection_limit=1' },
  },
});
```

### Issue 2: N+1 Query Problem

**Symptom**: Slow queries with many database calls

**Solution**: Use `include` or `select` with relations:

```typescript
// Bad - N+1 queries
const users = await prisma.user.findMany();
for (const user of users) {
  const posts = await prisma.post.findMany({ where: { authorId: user.id } });
}

// Good - single query with join
const users = await prisma.user.findMany({
  include: { posts: true },
});
```

### Issue 3: Type Errors After Schema Change

**Symptom**: TypeScript errors for new fields

**Solution**: Regenerate client after schema changes:

```bash
npx prisma generate
# Restart TypeScript server in IDE
```

---

## Best Practices

1. **Use single client instance** - Avoid connection pool exhaustion
2. **Include only needed relations** - Avoid over-fetching
3. **Use transactions for multiple writes** - Ensure data consistency
4. **Generate types** - Run `prisma generate` after schema changes
5. **Handle errors by code** - Use Prisma error codes for specific handling
6. **Use middleware** - For logging, soft deletes, audit trails

---

## Success Criteria

- [ ] Schema defines all models with relations
- [ ] Client singleton pattern implemented
- [ ] Migrations created and applied
- [ ] Error handling with Prisma error codes
- [ ] N+1 queries avoided with includes
- [ ] Transactions used for related operations

---

## References

- [Prisma Docs](https://www.prisma.io/docs)
- [Prisma Error Codes](https://www.prisma.io/docs/reference/api-reference/error-reference)
- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)

