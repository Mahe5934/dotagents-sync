---
name: cors-configuration
description: Configure CORS (Cross-Origin Resource Sharing) for APIs and web applications. Covers preflight requests, credentials, and security considerations. Use when APIs need to accept requests from different origins.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [cors, security, api, cross-origin, headers]
allowed-tools: Bash(npm:*) Read Write
---

# CORS Configuration

## When to use this skill

Use this skill when configuring Cross-Origin Resource Sharing for APIs.

**Primary Use Cases:**
- Frontend on different domain than API
- Public API access
- Mobile app backends
- Microservices communication

**Trigger Keywords**: CORS, cross-origin, Access-Control-Allow-Origin, preflight, OPTIONS request

**Related Skills**: `security-headers-helmet`, `express-middleware-patterns`, `fastify-plugins-lifecycle`

---

## Prerequisites

```bash
# Express
npm install cors

# Fastify
npm install @fastify/cors

# Hono - built-in
```

---

## Instructions

### Step 1: Express CORS Setup

```typescript
import express from 'express';
import cors from 'cors';

const app = express();

// Simple usage - allow all origins (NOT for production)
app.use(cors());

// Production configuration
app.use(cors({
  origin: ['https://myapp.com', 'https://admin.myapp.com'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true, // Allow cookies
  maxAge: 86400, // Cache preflight for 24 hours
}));
```

### Step 2: Fastify CORS Setup

```typescript
import Fastify from 'fastify';
import cors from '@fastify/cors';

const fastify = Fastify();

await fastify.register(cors, {
  origin: (origin, callback) => {
    const allowed = ['https://myapp.com', 'https://admin.myapp.com'];
    if (!origin || allowed.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed'), false);
    }
  },
  credentials: true,
});
```

### Step 3: Hono CORS Setup

```typescript
import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono();

app.use('*', cors({
  origin: ['https://myapp.com'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400,
}));
```

### Step 4: Next.js CORS (API Routes)

```typescript
// app/api/[...]/route.ts
import { NextResponse } from 'next/server';

const allowedOrigins = ['https://myapp.com', 'https://admin.myapp.com'];

export async function OPTIONS(request: Request) {
  const origin = request.headers.get('origin');
  
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': allowedOrigins.includes(origin!) ? origin! : '',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  });
}

export async function GET(request: Request) {
  const origin = request.headers.get('origin');
  
  const response = NextResponse.json({ data: 'value' });
  
  if (allowedOrigins.includes(origin!)) {
    response.headers.set('Access-Control-Allow-Origin', origin!);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }
  
  return response;
}
```

---

## Examples

### Example 1: Dynamic Origin Validation

```typescript
const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow: boolean) => void) => {
    // Allow requests with no origin (like mobile apps)
    if (!origin) return callback(null, true);
    
    // Check against database or pattern
    if (origin.endsWith('.myapp.com')) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'), false);
  },
};
```

---

## Best Practices

1. **Never Use `*` in Production**: Explicitly list allowed origins
2. **Be Careful with Credentials**: `credentials: true` requires specific origin, not `*`
3. **Cache Preflight**: Set `maxAge` to reduce OPTIONS requests

---

## Success Criteria

- [ ] Allowed origins receive proper headers
- [ ] Blocked origins get no CORS headers
- [ ] Preflight requests handled correctly
- [ ] Credentials work with specific origins

---

## References

- [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [CORS Specification](https://fetch.spec.whatwg.org/#cors-protocol)
