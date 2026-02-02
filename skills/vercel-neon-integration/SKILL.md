---
name: vercel-neon-integration
description: Integrate Vercel deployments with Neon serverless PostgreSQL. Covers connection pooling, environment setup, branching workflows, and preview database integration. Use when deploying Next.js apps with Neon databases to Vercel.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Vercel account, Neon account, and Next.js project.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: integration
  runtime: nodejs
  platform: vercel
  tags: [vercel, neon, postgres, integration, serverless, database]
allowed-tools: Bash(npm:*) Bash(vercel:*) Bash(neon:*) Read Write
---

# Vercel Neon Integration

## When to use this skill

Use when connecting Vercel-deployed applications to Neon PostgreSQL.

**Primary Use Cases:**
- Setting up Neon database for Vercel apps
- Configuring connection pooling for serverless
- Using Neon branches for preview deployments
- Database integration in CI/CD

**Trigger Keywords:**
Vercel Neon, Neon database Vercel, serverless postgres Vercel, Neon preview branches

**Related Skills:**
- `vercel-nextjs-deployment` - Deploy Next.js to Vercel
- `neon-serverless-postgres` - Neon configuration

## Prerequisites

### Required Accounts
- Vercel account with project
- Neon account with database

### Required Packages

```bash
npm install @neondatabase/serverless
```

## Instructions

### Step 1: Create Neon Project

```bash
# Via Neon CLI
npx neonctl projects create --name my-app

# Get connection string
npx neonctl connection-string --project-id <id>
```

### Step 2: Configure Vercel Integration

1. Go to Vercel Dashboard > Integrations
2. Install Neon integration
3. Connect Neon project

Or manually:

```bash
# Add to Vercel
vercel env add DATABASE_URL production
# Paste: postgres://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### Step 3: Configure Connection for Serverless

```typescript
// lib/db.ts
import { neon, neonConfig } from '@neondatabase/serverless';

// Enable connection pooling for serverless
neonConfig.fetchConnectionCache = true;

export const sql = neon(process.env.DATABASE_URL!);

// Query example
export async function getUsers() {
  const users = await sql`SELECT * FROM users LIMIT 10`;
  return users;
}
```

### Step 4: Drizzle ORM Integration

```typescript
// lib/db.ts
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });
```

### Step 5: Preview Branch Integration

```bash
# Create branch for preview
npx neonctl branches create --name preview-pr-123

# Get preview connection string
npx neonctl connection-string --branch preview-pr-123
```

**Automated in Vercel:**
```json
// vercel.json
{
  "build": {
    "env": {
      "DATABASE_URL": "@neon_database_url"
    }
  }
}
```

## Examples

### Example 1: Next.js Server Action

```typescript
// app/actions/users.ts
'use server';

import { sql } from '@/lib/db';

export async function createUser(name: string, email: string) {
  const [user] = await sql`
    INSERT INTO users (name, email) 
    VALUES (${name}, ${email}) 
    RETURNING *
  `;
  return user;
}
```

### Example 2: API Route with Pooling

```typescript
// app/api/users/route.ts
import { db } from '@/lib/db';
import { users } from '@/lib/schema';

export async function GET() {
  const allUsers = await db.select().from(users).limit(10);
  return Response.json(allUsers);
}
```

## Edge Cases

### Case 1: Cold Start Connection
**Handling**: Neon's serverless driver handles connection caching.

### Case 2: Connection Timeout
**Handling**: Configure timeout in connection string:
```
?connect_timeout=10
```

## Troubleshooting

### Issue: Connection refused
**Solution**: Verify IP allowlist or use pooled connection string.

### Issue: SSL required
**Solution**: Add `?sslmode=require` to connection string.

## Best Practices

1. **Use pooled connections** - Required for serverless
2. **Branch per PR** - Isolated preview databases
3. **Use Drizzle/Prisma** - Type-safe queries
4. **Monitor connections** - Avoid pool exhaustion

## Success Criteria

- [ ] Database connects from Vercel
- [ ] Queries work in serverless functions
- [ ] Preview deployments get preview database
- [ ] No connection pool exhaustion

## References

- [Neon Vercel Integration](https://neon.tech/docs/guides/vercel)
- [Neon Serverless Driver](https://neon.tech/docs/serverless/serverless-driver)
