---
name: neon-serverless-postgres
description: Serverless PostgreSQL with Neon. Covers connection handling, branching, and edge deployment. Use when building serverless applications with PostgreSQL.
license: Apache-2.0
compatibility: Neon, Node.js 18+, Edge runtimes
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: neon
  category: database
  runtime: multi
  platform: serverless
  tags: [neon, postgres, serverless, edge, branching]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Neon Serverless Postgres

## When to use this skill

Use this skill when building serverless applications that need PostgreSQL with Neon's branching and edge capabilities.

**Trigger Keywords:**
Neon, serverless Postgres, database branching, edge database, Neon HTTP

## Prerequisites

```bash
npm install @neondatabase/serverless
```

## Instructions

### Step 1: HTTP Connection (Edge)

```typescript
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

// Simple query
const users = await sql`SELECT * FROM users WHERE active = true`;

// Parameterized query
const user = await sql`SELECT * FROM users WHERE id = ${userId}`;

// Insert with returning
const [newUser] = await sql`
  INSERT INTO users (email, name) 
  VALUES (${email}, ${name}) 
  RETURNING *
`;
```

### Step 2: WebSocket Connection (Long-running)

```typescript
import { Pool } from '@neondatabase/serverless';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Use for transactions and multiple queries
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('INSERT INTO users (email) VALUES ($1)', [email]);
  await client.query('INSERT INTO audit (action) VALUES ($1)', ['user_created']);
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

### Step 3: With Drizzle ORM

```typescript
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

// Type-safe queries
const users = await db.select().from(schema.users);
```

### Step 4: Database Branching

```bash
# Create branch for development
neonctl branches create --name dev

# Get connection string for branch
neonctl connection-string dev

# Create branch from specific point
neonctl branches create --name feature-x --parent main --point-in-time "2024-01-01T00:00:00Z"
```

## Examples

### Edge Function Example

```typescript
// pages/api/users.ts (Vercel Edge)
import { neon } from '@neondatabase/serverless';

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  const sql = neon(process.env.DATABASE_URL!);
  const users = await sql`SELECT id, name, email FROM users LIMIT 10`;
  return Response.json({ users });
}
```

## Best Practices

1. **Use HTTP for edge** - Fastest cold start
2. **Use Pool for transactions** - WebSocket connection
3. **Leverage branching** - For dev/test isolation
4. **Connect with Drizzle** - Type-safe queries

## References

- [Neon Docs](https://neon.tech/docs)
- [Neon Serverless Driver](https://neon.tech/docs/serverless/serverless-driver)
