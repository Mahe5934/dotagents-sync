---
name: turso-edge-replication
description: Edge database with Turso (libSQL). Covers embedded replicas, sync strategies, and offline-first patterns. Use for globally distributed SQLite.
license: Apache-2.0
compatibility: Turso/libSQL, Node.js 18+, Edge runtimes
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: turso
  category: database
  runtime: multi
  platform: edge
  tags: [turso, libsql, sqlite, edge, replication]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Turso Edge Replication

## When to use this skill

Use this skill when building globally distributed applications that need SQLite at the edge with Turso.

**Trigger Keywords:**
Turso, libSQL, edge replication, embedded replicas, distributed SQLite

## Prerequisites

```bash
npm install @libsql/client
```

## Instructions

### Step 1: Remote Connection

```typescript
import { createClient } from '@libsql/client';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!
});

const result = await client.execute('SELECT * FROM users');
console.log(result.rows);
```

### Step 2: Embedded Replica (Edge-local)

```typescript
import { createClient } from '@libsql/client';

const client = createClient({
  url: 'file:local.db',                    // Local file
  syncUrl: process.env.TURSO_DATABASE_URL!, // Remote sync
  authToken: process.env.TURSO_AUTH_TOKEN!
});

// Sync from remote
await client.sync();

// Queries run against local replica (fast!)
const users = await client.execute('SELECT * FROM users');

// Writes sync automatically to remote
await client.execute({
  sql: 'INSERT INTO users (email) VALUES (?)',
  args: ['user@example.com']
});
```

### Step 3: Batched Operations

```typescript
await client.batch([
  'INSERT INTO users (email) VALUES ("user1@example.com")',
  'INSERT INTO users (email) VALUES ("user2@example.com")',
  { sql: 'INSERT INTO audit (action) VALUES (?)', args: ['bulk_insert'] }
], 'write');
```

### Step 4: Transactions

```typescript
const tx = await client.transaction('write');

try {
  await tx.execute({
    sql: 'INSERT INTO orders (user_id, total) VALUES (?, ?)',
    args: [userId, 100]
  });
  
  await tx.execute({
    sql: 'UPDATE users SET order_count = order_count + 1 WHERE id = ?',
    args: [userId]
  });
  
  await tx.commit();
} catch (error) {
  await tx.rollback();
  throw error;
}
```

## Examples

### Cloudflare Worker with Turso

```typescript
import { createClient } from '@libsql/client/web';

export default {
  async fetch(request: Request, env: Env) {
    const client = createClient({
      url: env.TURSO_URL,
      authToken: env.TURSO_TOKEN
    });

    const { rows } = await client.execute('SELECT * FROM products LIMIT 10');
    return Response.json({ products: rows });
  }
};
```

## Best Practices

1. **Use embedded replicas** - For read-heavy, latency-sensitive apps
2. **Sync on startup** - Call `client.sync()` during initialization
3. **Batch writes** - Use batch for multiple operations
4. **Use transactions** - For consistency

## References

- [Turso Docs](https://docs.turso.tech)
- [libSQL Client](https://github.com/tursodatabase/libsql-client-ts)
