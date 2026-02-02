---
name: nextjs-prisma-integration
description: Integrate Prisma ORM with Next.js for database access. Covers connection pooling, server actions, and edge runtime considerations. Use when building Next.js applications that need database access with Prisma.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Next.js 14+, Prisma 5+, PostgreSQL/MySQL/SQLite.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: integration
  runtime: nodejs
  platform: vercel
  tags: [nextjs, prisma, database, orm, integration]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# Next.js Prisma Integration

## When to use this skill

Use this skill when integrating Prisma ORM with Next.js for type-safe database access.

**Primary Use Cases:**
- Database operations in Server Components
- Server Actions with database mutations
- API routes with Prisma queries
- Data fetching in page components

**Trigger Keywords**: 
Next.js Prisma, Prisma integration, Next.js database, Prisma server actions

**Related Skills**:
- `prisma-patterns` - Core Prisma patterns
- `nextjs-15-app-router` - Next.js fundamentals

---

## Prerequisites

```bash
npm install prisma @prisma/client
npx prisma init
```

---

## Instructions

### Step 1: Configure Prisma Client Singleton

```typescript
// lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

### Step 2: Server Component Data Fetching

```typescript
// app/users/page.tsx
import { prisma } from '@/lib/prisma';

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20
  });

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Step 3: Server Actions

```typescript
// app/users/actions.ts
'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email()
});

export async function createUser(formData: FormData) {
  const data = createUserSchema.parse({
    name: formData.get('name'),
    email: formData.get('email')
  });

  await prisma.user.create({ data });
  revalidatePath('/users');
}

export async function deleteUser(id: string) {
  await prisma.user.delete({ where: { id } });
  revalidatePath('/users');
}
```

### Step 4: API Route Handler

```typescript
// app/api/users/route.ts
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  const users = await prisma.user.findMany();
  return NextResponse.json(users);
}

export async function POST(request: Request) {
  const body = await request.json();
  const user = await prisma.user.create({ data: body });
  return NextResponse.json(user, { status: 201 });
}
```

---

## Examples

### Example 1: Vercel Postgres with Prisma

```typescript
// prisma/schema.prisma
datasource db {
  provider  = "postgresql"
  url       = env("POSTGRES_PRISMA_URL")
  directUrl = env("POSTGRES_URL_NON_POOLING")
}

// lib/prisma.ts
import { PrismaClient } from '@prisma/client';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.POSTGRES_URL });
const adapter = new PrismaNeon(pool);

export const prisma = new PrismaClient({ adapter });
```

### Example 2: Dynamic Route with Prisma

```typescript
// app/users/[id]/page.tsx
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

export default async function UserPage({ params }: { params: { id: string } }) {
  const user = await prisma.user.findUnique({
    where: { id: params.id },
    include: { posts: true }
  });

  if (!user) notFound();

  return (
    <div>
      <h1>{user.name}</h1>
      <h2>Posts</h2>
      {user.posts.map((post) => (
        <article key={post.id}>{post.title}</article>
      ))}
    </div>
  );
}
```

---

## Troubleshooting

### Issue: Connection Pool Exhaustion

Use singleton pattern and connection pooling with Prisma Data Proxy or PgBouncer.

### Issue: Edge Runtime Incompatibility

Use Prisma Accelerate or edge-compatible adapters for Edge Runtime.

---

## Success Criteria

- [ ] Prisma client is singleton in development
- [ ] Server Components fetch data directly
- [ ] Server Actions handle mutations
- [ ] Connections are properly pooled

---

## References

- [Prisma Next.js Guide](https://www.prisma.io/docs/guides/nextjs)
- [prisma-patterns](../prisma-patterns/SKILL.md)
