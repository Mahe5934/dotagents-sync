---
name: hono-multi-runtime
description: Build Hono applications that work across Node.js, Bun, Deno, and Cloudflare Workers. Covers runtime abstraction, environment detection, and deployment strategies.
license: Apache-2.0
compatibility: Hono 4.x+, Node.js 18+, Bun, Deno, Cloudflare Workers
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: hono
  category: backend
  runtime: multi
  platform: multi
  tags: [hono, multi-runtime, nodejs, bun, deno, cloudflare]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Hono Multi-Runtime

## When to use this skill

Use this skill when building Hono applications that need to run on multiple JavaScript runtimes (Node.js, Bun, Deno, Cloudflare Workers).

**Trigger Keywords:**
Hono multi-runtime, cross-platform Hono, Hono Node.js, Hono Bun, Hono Deno, Hono Workers

## Instructions

### Step 1: Runtime-Agnostic App

```typescript
// src/app.ts - Pure Hono, no runtime-specific code
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

const app = new Hono();

app.use('*', logger());
app.use('*', cors());

app.get('/', (c) => c.json({ message: 'Hello from any runtime!' }));
app.get('/health', (c) => c.json({ status: 'ok' }));

export default app;
```

### Step 2: Runtime Entry Points

```typescript
// src/entry/node.ts
import { serve } from '@hono/node-server';
import app from '../app.js';

serve({ fetch: app.fetch, port: 3000 });
console.log('Running on Node.js');
```

```typescript
// src/entry/bun.ts
import app from '../app.js';

export default {
  port: 3000,
  fetch: app.fetch
};
```

```typescript
// src/entry/deno.ts
import app from '../app.ts';

Deno.serve({ port: 3000 }, app.fetch);
```

```typescript
// src/entry/cloudflare.ts
import app from '../app.js';

export default app;
```

### Step 3: Environment Abstraction

```typescript
// src/env.ts
export function getEnv(key: string): string | undefined {
  // Cloudflare Workers (from context)
  if (typeof (globalThis as any).env !== 'undefined') {
    return (globalThis as any).env[key];
  }
  
  // Bun
  if (typeof Bun !== 'undefined') {
    return Bun.env[key];
  }
  
  // Deno
  if (typeof Deno !== 'undefined') {
    return Deno.env.get(key);
  }
  
  // Node.js
  return process.env[key];
}

export function detectRuntime(): 'node' | 'bun' | 'deno' | 'cloudflare' | 'unknown' {
  if (typeof (globalThis as any).Bun !== 'undefined') return 'bun';
  if (typeof (globalThis as any).Deno !== 'undefined') return 'deno';
  if (typeof (globalThis as any).caches !== 'undefined') return 'cloudflare';
  if (typeof process !== 'undefined' && process.versions?.node) return 'node';
  return 'unknown';
}
```

### Step 4: Runtime-Specific Features

```typescript
// src/storage.ts
import { detectRuntime } from './env.js';

export interface Storage {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}

export async function createStorage(c?: any): Promise<Storage> {
  const runtime = detectRuntime();
  
  switch (runtime) {
    case 'cloudflare':
      // Use KV
      return {
        get: (key) => c.env.KV.get(key),
        set: (key, value) => c.env.KV.put(key, value)
      };
    
    case 'deno':
      // Use Deno KV
      const kv = await Deno.openKv();
      return {
        get: async (key) => (await kv.get([key])).value as string | null,
        set: async (key, value) => { await kv.set([key], value); }
      };
    
    default:
      // In-memory for Node/Bun
      const store = new Map<string, string>();
      return {
        get: async (key) => store.get(key) || null,
        set: async (key, value) => { store.set(key, value); }
      };
  }
}
```

### Step 5: Package.json Scripts

```json
{
  "scripts": {
    "dev:node": "tsx src/entry/node.ts",
    "dev:bun": "bun run src/entry/bun.ts",
    "deploy:cf": "wrangler deploy",
    "build": "tsc"
  }
}
```

## Examples

### Conditional Features

```typescript
import { Hono } from 'hono';
import { detectRuntime } from './env.js';

const app = new Hono();

app.get('/info', (c) => {
  const runtime = detectRuntime();
  return c.json({
    runtime,
    features: {
      nativeKV: runtime === 'cloudflare' || runtime === 'deno',
      nativeSqlite: runtime === 'bun',
      fileSystem: runtime !== 'cloudflare'
    }
  });
});
```

## Best Practices

1. **Keep app.ts pure** - No runtime-specific imports
2. **Abstract environment access** - Single getEnv function
3. **Use conditional imports** - Load runtime-specific code dynamically
4. **Test on all targets** - Before deploying

## References

- [Hono Getting Started](https://hono.dev/getting-started/basic)
- [Hono Adapters](https://hono.dev/getting-started/nodejs)
