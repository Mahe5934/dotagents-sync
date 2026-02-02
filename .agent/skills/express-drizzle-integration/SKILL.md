---
name: express-drizzle-integration
description: Integrate Drizzle ORM with Express.js for type-safe database access. Covers connection management, transactions, and repository patterns. Use when building Express APIs with Drizzle ORM.
license: Apache-2.0
compatibility: Express 4.x+, Drizzle ORM 0.29+, Node.js 18+, TypeScript 5+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: express
  category: backend
  runtime: nodejs
  tags: [express, drizzle, orm, database, postgresql]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Express Drizzle Integration

## When to use this skill

Use when building Express.js APIs with type-safe database access using Drizzle ORM.

**Primary Use Cases:**
- Express APIs with PostgreSQL, MySQL, or SQLite
- Type-safe database queries in route handlers
- Transaction management across multiple operations

**Trigger Keywords:** Express Drizzle, Express ORM, Express database, Drizzle Express

## Prerequisites

```bash
npm install express drizzle-orm postgres
npm install -D typescript @types/express drizzle-kit
```

## Instructions

### Step 1: Database Connection

```typescript
// src/db/connection.ts
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

const queryClient = postgres(process.env.DATABASE_URL!, { max: 10 });
export const db = drizzle(queryClient, { schema });

export async function closeConnection() {
  await queryClient.end();
}
```

### Step 2: Define Schema

```typescript
// src/db/schema.ts
import { pgTable, uuid, varchar, timestamp, text, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const posts = pgTable('posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content'),
  authorId: uuid('author_id').references(() => users.id).notNull()
});

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts)
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
```

### Step 3: Repository Pattern

```typescript
// src/repositories/userRepository.ts
import { eq, desc } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { users, User, NewUser } from '../db/schema.js';

export const userRepository = {
  async findById(id: string): Promise<User | undefined> {
    return db.query.users.findFirst({ where: eq(users.id, id) });
  },

  async findAll(page: number, limit: number) {
    const offset = (page - 1) * limit;
    return db.query.users.findMany({ limit, offset, orderBy: desc(users.createdAt) });
  },

  async create(data: NewUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  },

  async update(id: string, data: Partial<NewUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  },

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount > 0;
  }
};
```

### Step 4: Route Handlers

```typescript
// src/routes/users.ts
import { Router, Request, Response, NextFunction } from 'express';
import { userRepository } from '../repositories/userRepository.js';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const users = await userRepository.findAll(page, limit);
    res.json({ data: users });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const user = await userRepository.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const user = await userRepository.create(req.body);
    res.status(201).json(user);
  } catch (error) { next(error); }
});

export default router;
```

### Step 5: Transactions

```typescript
// src/services/userService.ts
import { db } from '../db/connection.js';
import { users, posts } from '../db/schema.js';

export async function createUserWithPost(userData, postData) {
  return db.transaction(async (tx) => {
    const [user] = await tx.insert(users).values(userData).returning();
    const [post] = await tx.insert(posts).values({ ...postData, authorId: user.id }).returning();
    return { user, post };
  });
}
```

### Step 6: App Setup

```typescript
// src/app.ts
import express from 'express';
import userRoutes from './routes/users.js';
import { closeConnection } from './db/connection.js';

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

process.on('SIGTERM', async () => {
  await closeConnection();
  process.exit(0);
});

export default app;
```

## Best Practices

1. **Use Repository Pattern** - Abstract database access for testability
2. **Transactions for Multi-Step** - Ensure data consistency
3. **Close Connections on Shutdown** - Prevent connection leaks
4. **Type Your Schema** - Use $inferSelect and $inferInsert

## Success Criteria

- [ ] Database connection properly configured
- [ ] Graceful shutdown closes connections
- [ ] Transactions used for multi-step operations
- [ ] Types inferred from schema

## References

- [Drizzle ORM](https://orm.drizzle.team/)
- [Express.js](https://expressjs.com/)
