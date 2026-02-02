---
name: trpc-end-to-end-types
description: Build type-safe APIs with tRPC for end-to-end TypeScript type inference without code generation. Use when building monorepo applications, internal APIs requiring type safety, or React/Next.js apps needing automatic type inference between client and server.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires TypeScript 5+, Node.js 18+, and tRPC v11.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: trpc
  category: backend
  runtime: nodejs
  platform: multi
  tags: [trpc, type-safety, typescript, rpc, api, end-to-end-types]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# tRPC End-to-End Types

## When to use this skill

Use this skill when building TypeScript APIs where you want automatic type inference between client and server without code generation.

**Primary Use Cases:**
- Next.js applications with API routes
- Monorepo setups sharing types between packages
- Internal APIs not exposed to third parties
- Rapid development with instant type feedback

**Trigger Keywords**: 
tRPC, type-safe API, end-to-end types, TypeScript RPC, no codegen, procedure, router, context

**Related Skills**:
- `trpc-monorepo-setup` - tRPC in monorepo configurations
- `nextjs-trpc-integration` - Next.js integration patterns
- `zod-schema-validation` - Input validation with Zod

**When NOT to use**:
- Public APIs consumed by non-TypeScript clients
- APIs requiring REST semantics (use `rest-api-design`)
- GraphQL requirements (use `graphql-schema-design`)

---

## Prerequisites

### Required Packages
```bash
npm install @trpc/server@^11.0.0 @trpc/client@^11.0.0 zod@^3.22.0
npm install @trpc/react-query@^11.0.0 @tanstack/react-query@^5.0.0 # For React
```

### Required Knowledge
- TypeScript generics and inference
- Zod schema validation
- Basic HTTP concepts

---

## Instructions

### Step 1: Create tRPC Router

```typescript
// server/trpc.ts
import { initTRPC, TRPCError } from '@trpc/server';
import { z } from 'zod';

// Context type for all procedures
interface Context {
  user?: { id: string; role: string };
  db: Database;
}

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});
```

### Step 2: Define Procedures

```typescript
// server/routers/users.ts
import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc';

export const userRouter = router({
  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.db.users.findById(input.id);
      if (!user) throw new TRPCError({ code: 'NOT_FOUND' });
      return user; // Type inferred automatically
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      email: z.string().email()
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.users.create(input);
    }),

  list: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(10),
      cursor: z.string().optional()
    }))
    .query(async ({ ctx, input }) => {
      const items = await ctx.db.users.findMany({
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined
      });
      
      let nextCursor: string | undefined;
      if (items.length > input.limit) {
        const nextItem = items.pop();
        nextCursor = nextItem?.id;
      }
      
      return { items, nextCursor };
    })
});
```

### Step 3: Create App Router

```typescript
// server/routers/_app.ts
import { router } from '../trpc';
import { userRouter } from './users';
import { postRouter } from './posts';

export const appRouter = router({
  users: userRouter,
  posts: postRouter
});

// Export type for client
export type AppRouter = typeof appRouter;
```

### Step 4: Create Client

```typescript
// client/trpc.ts
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../server/routers/_app';

export const trpc = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:3000/api/trpc'
    })
  ]
});

// Usage with full type inference
async function example() {
  // Types are inferred automatically
  const user = await trpc.users.getById.query({ id: 'uuid-here' });
  console.log(user.name); // TypeScript knows this is a string

  const newUser = await trpc.users.create.mutate({
    name: 'John',
    email: 'john@example.com'
  });
}
```

---

## Examples

### Example 1: React Query Integration

```typescript
// app/providers.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@/server/routers/_app';

export const trpc = createTRPCReact<AppRouter>();

export function Providers({ children }: { children: React.ReactNode }) {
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

// Component usage
function UserProfile({ userId }: { userId: string }) {
  const { data, isLoading } = trpc.users.getById.useQuery({ id: userId });
  
  if (isLoading) return <div>Loading...</div>;
  return <div>{data?.name}</div>; // data is fully typed
}
```

### Example 2: Optimistic Updates

```typescript
function CreateUserForm() {
  const utils = trpc.useUtils();
  
  const createUser = trpc.users.create.useMutation({
    onMutate: async (newUser) => {
      await utils.users.list.cancel();
      const previous = utils.users.list.getData();
      
      utils.users.list.setData(undefined, (old) => ({
        ...old,
        items: [...(old?.items ?? []), { ...newUser, id: 'temp' }]
      }));
      
      return { previous };
    },
    onError: (err, newUser, context) => {
      utils.users.list.setData(undefined, context?.previous);
    },
    onSettled: () => {
      utils.users.list.invalidate();
    }
  });

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      createUser.mutate({ name: 'New User', email: 'new@example.com' });
    }}>
      <button type="submit">Create User</button>
    </form>
  );
}
```

---

## Edge Cases

### Case 1: Handling Errors

```typescript
import { TRPCClientError } from '@trpc/client';

try {
  await trpc.users.getById.query({ id: 'invalid' });
} catch (error) {
  if (error instanceof TRPCClientError) {
    console.error(error.data?.code); // 'NOT_FOUND'
    console.error(error.message);
  }
}
```

### Case 2: Large Payloads

```typescript
// Use streaming for large responses
const subscription = trpc.posts.onNewPost.subscribe(undefined, {
  onData: (post) => console.log('New post:', post),
  onError: (err) => console.error('Subscription error:', err)
});
```

---

## Troubleshooting

### Issue: Types Not Inferring

**Cause**: Missing or incorrect AppRouter export.

**Solution**: Ensure `AppRouter` type is exported and imported correctly.

```typescript
// server/routers/_app.ts
export type AppRouter = typeof appRouter; // Must export this

// client/trpc.ts
import type { AppRouter } from '../server/routers/_app';
```

### Issue: Batching Not Working

**Solution**: Verify `httpBatchLink` is configured and server handles batched requests.

---

## Best Practices

### 1. Organize by Feature
Group related procedures in feature-specific routers.

### 2. Use Zod for All Inputs
Every procedure should validate inputs with Zod schemas.

### 3. Handle Errors Consistently
Use TRPCError with appropriate codes for all error cases.

---

## Success Criteria

- [ ] Client has full type inference from server procedures
- [ ] Input validation works with Zod schemas
- [ ] Mutations and queries function correctly
- [ ] Error handling provides meaningful feedback

---

## References

- [tRPC Official Documentation](https://trpc.io/docs)
- [tRPC + React Query](https://trpc.io/docs/client/react)
- [trpc-monorepo-setup](../trpc-monorepo-setup/SKILL.md)
