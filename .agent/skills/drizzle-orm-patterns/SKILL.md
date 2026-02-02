---
name: drizzle-orm-patterns
description: Type-safe database patterns with Drizzle ORM. Covers schema definition, queries, migrations, and relations. Use when building applications with Drizzle for PostgreSQL, MySQL, or SQLite.
license: Apache-2.0
compatibility: Drizzle ORM 0.28+, Node.js 18+, Bun, Deno
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: drizzle
  category: database
  runtime: multi
  platform: multi
  tags: [drizzle, orm, typescript, database, schema]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Drizzle ORM Patterns

## When to use this skill

Use this skill when building applications with Drizzle ORM for type-safe database access.

**Trigger Keywords:**
Drizzle ORM, Drizzle schema, type-safe ORM, Drizzle queries, Drizzle migrations

## Prerequisites

```bash
npm install drizzle-orm drizzle-kit
npm install @neondatabase/serverless  # For Neon
# or
npm install postgres                  # For node-postgres
# or
npm install better-sqlite3            # For SQLite
```

## Instructions

### Step 1: Schema Definition

```typescript
// src/db/schema.ts
import { pgTable, uuid, text, timestamp, integer, boolean, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: text('role').notNull().default('user'),
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  authorId: uuid('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  content: text('content'),
  published: boolean('published').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts)
}));

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id]
  })
}));
```

### Step 2: Database Connection

```typescript
// src/db/index.ts
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });

export type Database = typeof db;
```

### Step 3: Type-Safe Queries

```typescript
import { db } from './db';
import { users, posts } from './db/schema';
import { eq, and, or, desc, like, sql } from 'drizzle-orm';

// Select all
const allUsers = await db.select().from(users);

// Select with where
const user = await db.select().from(users).where(eq(users.email, email));

// Select specific columns
const emails = await db.select({ email: users.email }).from(users);

// Insert
const [newUser] = await db.insert(users).values({
  email: 'user@example.com',
  name: 'User'
}).returning();

// Update
await db.update(users)
  .set({ name: 'New Name' })
  .where(eq(users.id, userId));

// Delete
await db.delete(users).where(eq(users.id, userId));
```

### Step 4: Relations and Joins

```typescript
// Query with relations
const usersWithPosts = await db.query.users.findMany({
  with: {
    posts: true
  }
});

// Manual join
const postsWithAuthors = await db
  .select({
    post: posts,
    authorName: users.name
  })
  .from(posts)
  .leftJoin(users, eq(posts.authorId, users.id));
```

### Step 5: Migrations

```typescript
// drizzle.config.ts
import type { Config } from 'drizzle-kit';

export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!
  }
} satisfies Config;
```

```bash
# Generate migration
npx drizzle-kit generate

# Apply migration
npx drizzle-kit push
```

## Examples

### Example 1: CRUD Repository

```typescript
import { db } from './db';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';

export const userRepository = {
  findById: (id: string) =>
    db.query.users.findFirst({ where: eq(users.id, id) }),

  findByEmail: (email: string) =>
    db.query.users.findFirst({ where: eq(users.email, email) }),

  create: (data: typeof users.$inferInsert) =>
    db.insert(users).values(data).returning(),

  update: (id: string, data: Partial<typeof users.$inferInsert>) =>
    db.update(users).set(data).where(eq(users.id, id)).returning(),

  delete: (id: string) =>
    db.delete(users).where(eq(users.id, id))
};
```

### Example 2: Transactions

```typescript
import { db } from './db';
import { users, posts } from './db/schema';

// Transaction with rollback on error
await db.transaction(async (tx) => {
  const [user] = await tx.insert(users).values({
    email: 'author@example.com',
    name: 'Author'
  }).returning();

  await tx.insert(posts).values({
    authorId: user.id,
    title: 'First Post',
    content: 'Content here'
  });
});
```

### Example 3: Complex Queries

```typescript
import { db } from './db';
import { users, posts } from './db/schema';
import { eq, and, or, gt, like, count, sql } from 'drizzle-orm';

// Aggregation
const postCounts = await db
  .select({
    authorId: posts.authorId,
    postCount: count(posts.id),
  })
  .from(posts)
  .groupBy(posts.authorId);

// Subquery
const activeUsers = db
  .select({ id: users.id })
  .from(users)
  .where(gt(users.createdAt, new Date('2024-01-01')));

const recentPosts = await db
  .select()
  .from(posts)
  .where(sql`${posts.authorId} IN ${activeUsers}`);

// Raw SQL when needed
const result = await db.execute(sql`
  SELECT * FROM users WHERE email ILIKE ${'%@example.com'}
`);
```

---

## Edge Cases

### Case 1: Handling NULL Values

```typescript
import { isNull, isNotNull } from 'drizzle-orm';

// Find users without posts
const usersWithoutPosts = await db
  .select()
  .from(users)
  .leftJoin(posts, eq(users.id, posts.authorId))
  .where(isNull(posts.id));
```

### Case 2: Upsert Operations

```typescript
import { sql } from 'drizzle-orm';

// PostgreSQL upsert
await db.insert(users)
  .values({ id: 'user-1', email: 'test@example.com', name: 'Test' })
  .onConflictDoUpdate({
    target: users.email,
    set: { name: sql`excluded.name` }
  });
```

### Case 3: Pagination with Cursor

```typescript
async function getPaginatedPosts(cursor?: string, limit = 10) {
  const query = db.select().from(posts).orderBy(posts.createdAt).limit(limit);
  
  if (cursor) {
    return query.where(gt(posts.createdAt, new Date(cursor)));
  }
  return query;
}
```

---

## Troubleshooting

### Issue 1: Type Inference Not Working

**Symptom**: Types are `any` instead of inferred types

**Solution**: Ensure schema is passed to drizzle client:

```typescript
// Correct
import * as schema from './schema';
const db = drizzle(sql, { schema });

// Incorrect - no type inference for relations
const db = drizzle(sql);
```

### Issue 2: Relation Queries Fail

**Symptom**: `db.query.users.findMany` throws error

**Solution**: Define relations in schema and pass schema to drizzle:

```typescript
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts)
}));
```

### Issue 3: Migration Conflicts

**Symptom**: Migration fails with "already exists"

**Solution**: Use `drizzle-kit push` for development, `generate` + `migrate` for production:

```bash
# Development - direct push
npx drizzle-kit push

# Production - generate SQL files
npx drizzle-kit generate
npx drizzle-kit migrate
```

---

## Best Practices

1. **Define relations** - For type-safe nested queries
2. **Use returning()** - Get inserted/updated rows
3. **Infer types** - Use `$inferSelect` and `$inferInsert`
4. **Generate migrations** - Use drizzle-kit for schema changes
5. **Use transactions** - For multi-table operations
6. **Prepare statements** - For frequently executed queries

---

## Success Criteria

- [ ] Schema defines all tables with types
- [ ] Relations configured for nested queries
- [ ] Migrations generated and applied
- [ ] Type inference working in queries
- [ ] Transactions used for related operations
- [ ] Error handling implemented

---

## References

- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [Drizzle Kit CLI](https://orm.drizzle.team/kit-docs/overview)
- [Drizzle Relations](https://orm.drizzle.team/docs/rqb)

