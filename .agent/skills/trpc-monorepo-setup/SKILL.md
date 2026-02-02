---
name: trpc-monorepo-setup
description: Configure tRPC in a monorepo with shared types between packages. Use when building full-stack TypeScript monorepos with type-safe APIs between apps and packages.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires TypeScript 5+, tRPC v11, pnpm/npm workspaces.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: trpc
  category: backend
  runtime: nodejs
  platform: multi
  tags: [trpc, monorepo, turborepo, workspaces, type-sharing]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# tRPC Monorepo Setup

## When to use this skill

Use this skill when setting up tRPC in a monorepo with shared types across packages.

**Primary Use Cases:**
- Turborepo with tRPC
- pnpm workspaces with shared types
- Full-stack monorepo with type inference

**Trigger Keywords**: 
tRPC monorepo, Turborepo tRPC, workspace types, shared router, monorepo type safety

---

## Prerequisites

```bash
pnpm init
pnpm add -D turbo typescript
```

---

## Instructions

### Step 1: Monorepo Structure

```
my-monorepo/
├── package.json
├── turbo.json
├── packages/
│   └── api/           # tRPC router and types
│       ├── package.json
│       └── src/
│           ├── index.ts
│           └── routers/
└── apps/
    ├── web/           # Next.js frontend
    └── server/        # Node.js backend
```

### Step 2: API Package Setup

```json
// packages/api/package.json
{
  "name": "@repo/api",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./client": "./src/client.ts"
  }
}
```

```typescript
// packages/api/src/index.ts
export { appRouter, type AppRouter } from './routers/_app';
export { createContext, type Context } from './context';
export { router, publicProcedure, protectedProcedure } from './trpc';
```

### Step 3: Use in Apps

```typescript
// apps/server/src/index.ts
import { appRouter, createContext } from '@repo/api';
import { createHTTPServer } from '@trpc/server/adapters/standalone';

createHTTPServer({
  router: appRouter,
  createContext
}).listen(3001);
```

```typescript
// apps/web/lib/trpc.ts
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '@repo/api';

export const trpc = createTRPCClient<AppRouter>({
  links: [httpBatchLink({ url: 'http://localhost:3001' })]
});
```

---

## Examples

### Example 1: Turborepo Configuration

```json
// turbo.json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

---

## Success Criteria

- [ ] Types are shared across apps
- [ ] AppRouter is exported from API package
- [ ] Client apps have full type inference
- [ ] Turborepo builds in correct order

---

## References

- [tRPC Documentation](https://trpc.io/docs)
- [trpc-end-to-end-types](../trpc-end-to-end-types/SKILL.md)
