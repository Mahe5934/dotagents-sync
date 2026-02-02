---
name: hono-edge-apis
description: Build edge-native APIs with Hono. Covers routing, middleware, and deployment to Cloudflare Workers, Vercel Edge, and Deno Deploy. Use when building APIs for edge runtimes.
license: Apache-2.0
compatibility: Hono 4.x+, Works on Cloudflare Workers, Deno, Bun, Node.js
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: hono
  category: backend
  runtime: multi
  platform: edge
  tags: [hono, edge, api, cloudflare, workers, deno, bun]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Hono Edge APIs

## When to use this skill

Use this skill when building APIs for edge runtimes like Cloudflare Workers, Vercel Edge, or Deno Deploy where minimal bundle size and fast cold starts are critical.

**Primary Use Cases:**
- Edge-first API development
- Serverless functions with minimal overhead
- APIs requiring global low-latency
- Multi-runtime deployment

**Trigger Keywords:**
Hono, edge API, Cloudflare Workers, edge function, serverless, Deno Deploy, Vercel Edge, edge runtime

## Prerequisites

### Required Packages
```bash
npm install hono
```

## Instructions

### Step 1: Basic Hono App

```typescript
// src/index.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors());
app.use('*', prettyJSON());

// Routes
app.get('/', (c) => c.json({ message: 'Hello Hono!' }));

app.get('/api/users', (c) => {
  return c.json({ users: [] });
});

app.post('/api/users', async (c) => {
  const body = await c.req.json();
  return c.json({ user: body }, 201);
});

export default app;
```

### Step 2: Route Grouping

```typescript
import { Hono } from 'hono';

// Create route groups
const users = new Hono();
const products = new Hono();

users.get('/', (c) => c.json({ users: [] }));
users.get('/:id', (c) => c.json({ id: c.req.param('id') }));
users.post('/', async (c) => {
  const body = await c.req.json();
  return c.json(body, 201);
});

products.get('/', (c) => c.json({ products: [] }));
products.get('/:id', (c) => c.json({ id: c.req.param('id') }));

// Main app
const app = new Hono();
app.route('/api/users', users);
app.route('/api/products', products);

export default app;
```

### Step 3: Validation with Zod

```typescript
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  age: z.number().int().positive().optional()
});

const app = new Hono();

app.post(
  '/users',
  zValidator('json', createUserSchema),
  (c) => {
    const data = c.req.valid('json');
    // data is typed!
    return c.json({ user: data }, 201);
  }
);
```

### Step 4: Context and Environment

```typescript
// Type-safe environment bindings
type Bindings = {
  DATABASE_URL: string;
  API_KEY: string;
  KV: KVNamespace;
};

type Variables = {
  user: { id: string; email: string };
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use('/api/*', async (c, next) => {
  // Access environment
  const apiKey = c.env.API_KEY;
  
  // Set variables
  c.set('user', { id: '123', email: 'user@example.com' });
  
  await next();
});

app.get('/api/profile', (c) => {
  const user = c.get('user');
  return c.json(user);
});
```

### Step 5: Deploy to Cloudflare Workers

```typescript
// wrangler.toml
// name = "my-api"
// main = "src/index.ts"
// compatibility_date = "2024-01-01"

// src/index.ts
import { Hono } from 'hono';

const app = new Hono();

app.get('/', (c) => c.json({ status: 'ok' }));

export default app;
```

```bash
# Deploy
npx wrangler deploy
```

### Step 6: Deploy to Deno

```typescript
// main.ts
import { Hono } from 'https://deno.land/x/hono/mod.ts';

const app = new Hono();

app.get('/', (c) => c.json({ message: 'Hello from Deno!' }));

Deno.serve(app.fetch);
```

## Examples

### Example 1: REST API with KV Storage

```typescript
import { Hono } from 'hono';

type Bindings = { USERS: KVNamespace };

const app = new Hono<{ Bindings: Bindings }>();

app.get('/users/:id', async (c) => {
  const id = c.req.param('id');
  const user = await c.env.USERS.get(id, 'json');
  
  if (!user) {
    return c.json({ error: 'Not found' }, 404);
  }
  
  return c.json(user);
});

app.post('/users', async (c) => {
  const body = await c.req.json();
  const id = crypto.randomUUID();
  
  await c.env.USERS.put(id, JSON.stringify({ id, ...body }));
  
  return c.json({ id, ...body }, 201);
});

export default app;
```

### Example 2: JWT Authentication

```typescript
import { Hono } from 'hono';
import { jwt } from 'hono/jwt';

const app = new Hono();

app.use('/api/*', jwt({ secret: 'your-secret' }));

app.get('/api/protected', (c) => {
  const payload = c.get('jwtPayload');
  return c.json({ message: 'Protected', user: payload.sub });
});
```

## Edge Cases

### Case 1: Streaming Responses

```typescript
app.get('/stream', (c) => {
  return c.streamText(async (stream) => {
    for (let i = 0; i < 5; i++) {
      await stream.write(`Line ${i}\n`);
      await stream.sleep(1000);
    }
  });
});
```

### Case 2: Binary Responses

```typescript
app.get('/image', async (c) => {
  const image = await fetch('https://example.com/image.png');
  return new Response(image.body, {
    headers: { 'Content-Type': 'image/png' }
  });
});
```

## Troubleshooting

### Issue 1: Module Not Found in Workers

**Solution**: Use ES modules import syntax, ensure wrangler.toml has correct config.

### Issue 2: Cold Start Latency

**Solution**: Keep bundle size small, use edge caching (Cache API).

## Best Practices

1. **Keep bundle size minimal** - Import only what you need
2. **Use edge caching** - Cache API for repeated requests
3. **Type your bindings** - Full TypeScript support
4. **Group routes** - Organize with route groups
5. **Validate input** - Use zValidator for all inputs

## Success Criteria

- [ ] App works on target edge runtime
- [ ] Routes organized in groups
- [ ] Input validation on POST/PATCH
- [ ] Environment variables typed
- [ ] Bundle size under 1MB

## References

- [Hono Documentation](https://hono.dev/)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Hono Examples](https://github.com/honojs/hono/tree/main/examples)
