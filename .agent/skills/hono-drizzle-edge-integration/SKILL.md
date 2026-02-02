---
name: hono-drizzle-edge-integration
description: Integrate Hono with Drizzle ORM for edge-optimized database access. Covers Cloudflare D1, Turso, and serverless PostgreSQL patterns. Use when building edge APIs with type-safe database access.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Hono 4+, Drizzle ORM, edge-compatible database.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: hono
  category: integration
  runtime: edge
  platform: cloudflare
  tags: [hono, drizzle, edge, d1, turso, integration]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# Hono Drizzle Edge Integration

## When to use this skill

Use this skill when integrating Hono with Drizzle ORM for edge-runtime database access.

**Primary Use Cases:**
- Cloudflare Workers with D1 database
- Edge functions with Turso
- Serverless APIs with Neon PostgreSQL

**Trigger Keywords**: 
Hono Drizzle, edge database, D1 integration, Turso edge, Cloudflare Workers database

**Related Skills**:
- `hono-edge-apis` - Hono API patterns
- `drizzle-orm-patterns` - Drizzle fundamentals
- `turso-edge-replication` - Turso patterns

---

## Prerequisites

```bash
npm install hono drizzle-orm
npm install @libsql/client  # For Turso
npm install @neondatabase/serverless  # For Neon
```

---

## Instructions

### Step 1: Cloudflare D1 Setup

```typescript
// schema.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique()
});

// app.ts
import { Hono } from 'hono';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

type Bindings = { DB: D1Database };

const app = new Hono<{ Bindings: Bindings }>();

app.get('/users', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const users = await db.query.users.findMany();
  return c.json(users);
});

app.post('/users', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();
  const result = await db.insert(schema.users).values(body).returning();
  return c.json(result[0], 201);
});

export default app;
```

### Step 2: Turso Setup

```typescript
// db.ts
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';

export function createDb(env: { TURSO_URL: string; TURSO_TOKEN: string }) {
  const client = createClient({
    url: env.TURSO_URL,
    authToken: env.TURSO_TOKEN
  });
  return drizzle(client, { schema });
}

// app.ts
import { Hono } from 'hono';
import { createDb } from './db';

type Bindings = { TURSO_URL: string; TURSO_TOKEN: string };

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', async (c, next) => {
  c.set('db', createDb(c.env));
  await next();
});

app.get('/users', async (c) => {
  const db = c.get('db');
  const users = await db.query.users.findMany();
  return c.json(users);
});
```

### Step 3: Neon Serverless

```typescript
// db.ts
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

export function createDb(connectionString: string) {
  const sql = neon(connectionString);
  return drizzle(sql, { schema });
}

// app.ts
app.get('/users', async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const users = await db.select().from(schema.users);
  return c.json(users);
});
```

---

## Examples

### Example 1: Middleware Pattern

```typescript
import { createMiddleware } from 'hono/factory';
import { drizzle, DrizzleD1Database } from 'drizzle-orm/d1';

type Variables = { db: DrizzleD1Database };

const dbMiddleware = createMiddleware<{ Bindings: { DB: D1Database }; Variables: Variables }>(
  async (c, next) => {
    c.set('db', drizzle(c.env.DB));
    await next();
  }
);

app.use('*', dbMiddleware);

app.get('/users', async (c) => {
  const users = await c.var.db.select().from(schema.users);
  return c.json(users);
});
```

---

## Troubleshooting

### Issue: Client Not Edge-Compatible

Use edge-specific drivers: `drizzle-orm/d1`, `drizzle-orm/libsql`, `drizzle-orm/neon-http`.

### Issue: Connection Pool Exhaustion

Edge functions are stateless; create client per request.

---

## Success Criteria

- [ ] Database queries work in edge runtime
- [ ] Type inference from Drizzle schema
- [ ] Environment bindings properly typed
- [ ] Migrations apply successfully

---

## References

- [Drizzle with D1](https://orm.drizzle.team/docs/get-started-sqlite#cloudflare-d1)
- [hono-edge-apis](../hono-edge-apis/SKILL.md)
- [drizzle-orm-patterns](../drizzle-orm-patterns/SKILL.md)
