---
name: nextjs-trpc-integration
description: Integrate tRPC with Next.js App Router for type-safe API development. Covers server components, client components, and React Server Components patterns. Use when building Next.js applications with tRPC for full-stack type safety.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Next.js 14+, tRPC v11, TypeScript 5+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: integration
  runtime: nodejs
  platform: vercel
  tags: [nextjs, trpc, integration, app-router, type-safety]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# Next.js tRPC Integration

## When to use this skill

Use this skill when setting up tRPC in a Next.js App Router application for type-safe API development.

**Primary Use Cases:**
- Full-stack Next.js applications
- Type-safe API routes
- Server component data fetching
- Client component mutations

**Trigger Keywords**: 
Next.js tRPC, tRPC App Router, tRPC integration, Next.js type-safe API

**Related Skills**:
- `trpc-end-to-end-types` - Core tRPC patterns
- `nextjs-15-app-router` - Next.js fundamentals
- `tanstack-query-server-state` - React Query integration

---

## Prerequisites

```bash
npm install @trpc/server@^11.0.0 @trpc/client@^11.0.0 @trpc/react-query@^11.0.0
npm install @tanstack/react-query@^5.0.0 zod@^3.22.0
```

---

## Instructions

### Step 1: Create tRPC Server

```typescript
// lib/trpc/init.ts
import { initTRPC, TRPCError } from '@trpc/server';
import { cache } from 'react';
import { headers } from 'next/headers';

interface Context {
  user: { id: string } | null;
}

export const createContext = cache(async (): Promise<Context> => {
  const headersList = await headers();
  const token = headersList.get('authorization');
  const user = token ? await verifyToken(token) : null;
  return { user };
});

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx: { user: ctx.user } });
});
```

### Step 2: Define Router

```typescript
// lib/trpc/routers/_app.ts
import { router, publicProcedure } from '../init';
import { z } from 'zod';

export const appRouter = router({
  hello: publicProcedure
    .input(z.object({ name: z.string() }))
    .query(({ input }) => `Hello ${input.name}`),
  
  users: router({
    list: publicProcedure.query(async () => {
      return db.user.findMany();
    }),
    byId: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        return db.user.findUnique({ where: { id: input.id } });
      })
  })
});

export type AppRouter = typeof appRouter;
```

### Step 3: Create API Route Handler

```typescript
// app/api/trpc/[trpc]/route.ts
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '@/lib/trpc/routers/_app';
import { createContext } from '@/lib/trpc/init';

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext
  });

export { handler as GET, handler as POST };
```

### Step 4: Create Client Provider

```typescript
// lib/trpc/client.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { createTRPCReact } from '@trpc/react-query';
import { useState } from 'react';
import type { AppRouter } from './routers/_app';

export const trpc = createTRPCReact<AppRouter>();

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [httpBatchLink({ url: '/api/trpc' })]
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </trpc.Provider>
  );
}
```

### Step 5: Server Component Usage

```typescript
// app/users/page.tsx
import { createContext } from '@/lib/trpc/init';
import { appRouter } from '@/lib/trpc/routers/_app';

export default async function UsersPage() {
  const ctx = await createContext();
  const caller = appRouter.createCaller(ctx);
  const users = await caller.users.list();

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Step 6: Client Component Usage

```typescript
// components/UserList.tsx
'use client';

import { trpc } from '@/lib/trpc/client';

export function UserList() {
  const { data, isLoading } = trpc.users.list.useQuery();

  if (isLoading) return <div>Loading...</div>;

  return (
    <ul>
      {data?.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

---

## Examples

### Example 1: Mutations with Optimistic Updates

```typescript
'use client';

function CreateUserForm() {
  const utils = trpc.useUtils();
  
  const createUser = trpc.users.create.useMutation({
    onMutate: async (newUser) => {
      await utils.users.list.cancel();
      const previous = utils.users.list.getData();
      utils.users.list.setData(undefined, (old) => [
        ...(old ?? []),
        { id: 'temp', ...newUser }
      ]);
      return { previous };
    },
    onError: (_, __, context) => {
      utils.users.list.setData(undefined, context?.previous);
    },
    onSettled: () => utils.users.list.invalidate()
  });

  return (
    <button onClick={() => createUser.mutate({ name: 'New User' })}>
      Create User
    </button>
  );
}
```

---

## Troubleshooting

### Issue: Types Not Inferring

Ensure `AppRouter` is exported and imported correctly in client.

### Issue: Hydration Mismatch

Wrap client components in Suspense boundaries.

---

## Success Criteria

- [ ] Server components fetch data directly
- [ ] Client components use React Query hooks
- [ ] Types are inferred end-to-end
- [ ] Mutations invalidate queries correctly

---

## References

- [tRPC Next.js Integration](https://trpc.io/docs/client/nextjs)
- [trpc-end-to-end-types](../trpc-end-to-end-types/SKILL.md)
