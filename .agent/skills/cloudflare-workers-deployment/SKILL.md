---
name: cloudflare-workers-deployment
description: Deploy serverless applications to Cloudflare Workers for global edge execution. Covers Wrangler CLI, KV storage, D1 databases, and deployment patterns. Use when building globally distributed APIs, edge workers, or Cloudflare-hosted applications.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Wrangler CLI, and Cloudflare account.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: cloudflare
  category: infrastructure
  runtime: edge
  platform: cloudflare
  tags: [cloudflare, workers, edge, serverless, wrangler, kv, d1]
allowed-tools: Bash(npm:*) Bash(npx:*) Bash(wrangler:*) Read Write
---

# Cloudflare Workers Deployment

## When to use this skill

Use when deploying serverless applications to Cloudflare's global edge network.

**Primary Use Cases:**
- Deploying edge-first APIs with global distribution
- Building serverless workers with KV or D1 storage
- Creating middleware and request handlers
- Implementing edge caching and transformation
- Deploying Hono or other edge-compatible frameworks

**Trigger Keywords:**
Cloudflare Workers, Wrangler, edge deployment, Cloudflare Pages, KV storage, D1 database, Workers deployment

**Related Skills:**
- `hono-edge-apis` - Build APIs for Workers
- `turso-edge-replication` - Edge database integration

**When NOT to use:**
- For Node.js-specific applications (use `vercel-nextjs-deployment`)
- When needing long execution times (>30s CPU time)

## Prerequisites

### Required Tools
- **Node.js** (18.0.0+)
- **Wrangler CLI** (3.0.0+)
- **Cloudflare account** (free tier available)

```bash
npm install -g wrangler
wrangler login
```

## Instructions

### Step 1: Initialize Worker Project

```bash
npm create cloudflare@latest my-worker
cd my-worker
```

**Project Structure:**
```
my-worker/
├── src/
│   └── index.ts
├── wrangler.toml
├── package.json
└── tsconfig.json
```

### Step 2: Configure wrangler.toml

```toml
# wrangler.toml
name = "my-worker"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[vars]
ENVIRONMENT = "production"

[[kv_namespaces]]
binding = "MY_KV"
id = "your-kv-namespace-id"

[[d1_databases]]
binding = "DB"
database_name = "my-database"
database_id = "your-database-id"
```

### Step 3: Create Worker Handler

```typescript
// src/index.ts
export interface Env {
  MY_KV: KVNamespace;
  DB: D1Database;
  ENVIRONMENT: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    
    if (url.pathname === '/api/data') {
      const cached = await env.MY_KV.get('data');
      if (cached) return Response.json(JSON.parse(cached));
      
      const data = { message: 'Hello from Workers!' };
      ctx.waitUntil(
        env.MY_KV.put('data', JSON.stringify(data), { expirationTtl: 3600 })
      );
      return Response.json(data);
    }
    
    return new Response('Not Found', { status: 404 });
  },
};
```

### Step 4: Deploy to Cloudflare

```bash
# Deploy to production
wrangler deploy

# Deploy to specific environment
wrangler deploy --env staging

# View logs
wrangler tail
```

**Expected Output:**
```
Uploaded my-worker (1.23 sec)
Published my-worker (0.45 sec)
  https://my-worker.your-subdomain.workers.dev
```

## Examples

### Example 1: Hono on Workers

```typescript
// src/index.ts
import { Hono } from 'hono';

const app = new Hono();

app.get('/', (c) => c.json({ message: 'Hello!' }));
app.get('/api/users/:id', (c) => {
  const id = c.req.param('id');
  return c.json({ id, name: 'User' });
});

export default app;
```

### Example 2: D1 Database Access

```typescript
// src/index.ts
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { results } = await env.DB.prepare(
      'SELECT * FROM users WHERE id = ?'
    ).bind(1).all();
    
    return Response.json(results);
  },
};
```

## Edge Cases

### Case 1: CPU Time Limit
**Handling**: Split work with `ctx.waitUntil()` for background tasks.

### Case 2: KV Eventual Consistency
**Handling**: Use cache headers and accept 60-second consistency window.

## Troubleshooting

### Issue: "Script too large"
**Solution**: Tree-shake dependencies, use dynamic imports.

### Issue: KV not updating
**Cause**: Eventual consistency. Wait 60 seconds or use different key.

## Best Practices

1. **Use waitUntil for background work** - Don't block response
2. **Minimize cold starts** - Keep bundles small
3. **Cache aggressively** - Use KV for expensive operations

## Success Criteria

- [ ] Worker deploys successfully
- [ ] Response time under 50ms globally
- [ ] KV/D1 bindings work correctly

## References

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
- [Workers KV](https://developers.cloudflare.com/workers/runtime-apis/kv/)
