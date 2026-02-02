---
name: vercel-edge-functions
description: Build and deploy Vercel Edge Functions for low-latency API endpoints and middleware. Covers Edge Runtime constraints, streaming responses, and global deployment. Use when building APIs requiring sub-50ms latency, geo-aware logic, or middleware.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Next.js 14+, and Vercel.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: infrastructure
  runtime: edge
  platform: vercel
  tags: [vercel, edge, serverless, low-latency, middleware, streaming]
allowed-tools: Bash(npm:*) Bash(npx:*) Bash(vercel:*) Read Write
---

# Vercel Edge Functions

## When to use this skill

Use this skill when building edge-deployed functions on Vercel requiring minimal latency.

**Primary Use Cases:**
- Building low-latency API endpoints (sub-50ms response)
- Implementing authentication/authorization middleware
- A/B testing and feature flags at the edge
- Geo-based content personalization
- Request/response transformation
- Rate limiting and bot protection

**Trigger Keywords:**
Vercel Edge, Edge Functions, Edge Runtime, Edge Middleware, low latency API, geo-routing, streaming responses, Vercel middleware

**Related Skills:**
- `vercel-nextjs-deployment` - Deploy Next.js applications
- `rate-limiting-strategies` - Edge-based rate limiting

**When NOT to use:**
- For heavy computation (use serverless Node.js)
- When Node.js APIs required (fs, net, child_process)
- For long-running operations (>30 seconds)

## Prerequisites

### Required Tools
- **Node.js** (18.0.0+)
- **Next.js** (14.0.0+)
- **Vercel CLI** (33.0.0+)

### Environment Requirements
- **Runtime**: Edge Runtime (V8 isolates)
- **Memory**: 128MB per function
- **Execution Time**: 30 seconds maximum

## Instructions

### Step 1: Create Edge API Route

```typescript
// app/api/hello/route.ts
export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get('name') || 'World';
  
  return Response.json({
    message: `Hello, ${name}!`,
    region: process.env.VERCEL_REGION || 'local',
  });
}
```

**Why**: `export const runtime = 'edge'` runs function in V8 isolates globally.

### Step 2: Implement Edge Middleware

```typescript
// middleware.ts (project root)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const country = request.geo?.country || 'US';
  
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-country', country);
  
  // Geo-based redirect
  if (country === 'DE' && !request.nextUrl.pathname.startsWith('/de')) {
    return NextResponse.redirect(
      new URL(`/de${request.nextUrl.pathname}`, request.url)
    );
  }
  
  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

### Step 3: Implement Auth at Edge

```typescript
// middleware.ts
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/public')) {
    return NextResponse.next();
  }
  
  const token = request.cookies.get('auth-token')?.value;
  
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const headers = new Headers(request.headers);
    headers.set('x-user-id', payload.sub as string);
    return NextResponse.next({ request: { headers } });
  } catch {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}
```

### Step 4: Streaming Response

```typescript
// app/api/stream/route.ts
export const runtime = 'edge';

export async function GET() {
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      for (let i = 0; i < 5; i++) {
        controller.enqueue(encoder.encode(`data: Message ${i + 1}\n\n`));
        await new Promise(r => setTimeout(r, 500));
      }
      controller.close();
    },
  });
  
  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream' },
  });
}
```

### Step 5: Regional Execution

```typescript
// app/api/regional/route.ts
export const runtime = 'edge';
export const preferredRegion = ['iad1', 'fra1'];

export async function GET() {
  return Response.json({
    executedIn: process.env.VERCEL_REGION,
  });
}
```

## Examples

### Example 1: A/B Testing

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith('/pricing')) {
    return NextResponse.next();
  }
  
  const variant = request.cookies.get('ab-variant')?.value 
    || (Math.random() < 0.5 ? 'control' : 'variant');
  
  const url = request.nextUrl.clone();
  url.pathname = `/pricing/${variant}`;
  
  const response = NextResponse.rewrite(url);
  response.cookies.set('ab-variant', variant, { maxAge: 60 * 60 * 24 * 30 });
  
  return response;
}
```

### Example 2: Rate Limiting with Upstash

```typescript
// app/api/limited/route.ts
export const runtime = 'edge';

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});

export async function GET(request: Request) {
  const ip = request.headers.get('x-forwarded-for') || 'anonymous';
  const { success, remaining } = await ratelimit.limit(ip);
  
  if (!success) {
    return Response.json({ error: 'Rate limited' }, { status: 429 });
  }
  
  return Response.json({ message: 'Success', remaining });
}
```

## Edge Cases

### Case 1: Cold Start Impact

**Handling**: Keep bundle size small, use `preferredRegion` to limit scope.

```json
// vercel.json - warm functions
{
  "crons": [{ "path": "/api/health", "schedule": "*/5 * * * *" }]
}
```

### Case 2: Memory Limit Exceeded

**Handling**: Stream large responses instead of buffering.

```typescript
// Stream instead of buffer
const response = await fetch('https://api.example.com/large');
return new Response(response.body);
```

## Troubleshooting

### Issue: Module Not Found

**Cause**: Using Node.js-only modules

**Solution**: Use edge-compatible alternatives:
- `crypto` -> `crypto.subtle`
- `jsonwebtoken` -> `jose`

### Issue: Timeout

**Solution**: Add timeout to fetch:

```typescript
const controller = new AbortController();
setTimeout(() => controller.abort(), 5000);
await fetch(url, { signal: controller.signal });
```

## Best Practices

### 1. Minimal Bundle Size
Use specific imports, avoid heavy libraries.

### 2. Proper Caching
```typescript
return Response.json(data, {
  headers: { 'Cache-Control': 's-maxage=60' },
});
```

### 3. Graceful Error Handling
Always return meaningful error responses with status codes.

## Success Criteria

- [ ] Edge function responds within 50ms P95
- [ ] Cold start under 20ms
- [ ] Bundle size under 1MB
- [ ] No Node.js-only dependencies

## References

- [Vercel Edge Functions](https://vercel.com/docs/functions/edge-functions)
- [Edge Runtime](https://vercel.com/docs/functions/edge-functions/edge-runtime)
- [Edge Middleware](https://vercel.com/docs/functions/edge-middleware)
