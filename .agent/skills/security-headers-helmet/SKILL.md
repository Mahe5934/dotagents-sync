---
name: security-headers-helmet
description: Configure security headers with Helmet.js for Express/Fastify applications. Covers CSP, HSTS, XSS protection, and frame options. Use when hardening HTTP security headers.
license: Apache-2.0
compatibility: Node.js 18+, Express or Fastify.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: express
  category: security
  runtime: nodejs
  platform: multi
  tags: [security, helmet, headers, csp, hsts]
allowed-tools: Bash(npm:*) Read Write
---

# Security Headers with Helmet

## When to use this skill

Use when configuring HTTP security headers for Node.js web applications.

**Trigger Keywords:** Helmet.js, security headers, CSP, HSTS, X-Frame-Options, XSS protection

## Prerequisites

```bash
npm install helmet
# For Fastify
npm install @fastify/helmet
```

## Instructions

### Step 1: Basic Helmet Setup (Express)

```typescript
import express from 'express';
import helmet from 'helmet';

const app = express();

// Apply all default security headers
app.use(helmet());
```

### Step 2: Configure Individual Headers

```typescript
app.use(helmet({
  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.example.com"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.example.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
    },
  },
  
  // HTTP Strict Transport Security
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  
  // Prevent clickjacking
  frameguard: { action: 'deny' },
  
  // Disable X-Powered-By
  hidePoweredBy: true,
  
  // Prevent MIME type sniffing
  noSniff: true,
  
  // XSS filter
  xssFilter: true,
}));
```

### Step 3: Fastify Setup

```typescript
import Fastify from 'fastify';
import helmet from '@fastify/helmet';

const fastify = Fastify();

await fastify.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
    },
  },
});
```

### Step 4: Development vs Production

```typescript
const isProduction = process.env.NODE_ENV === 'production';

app.use(helmet({
  contentSecurityPolicy: isProduction ? {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
    },
  } : false, // Disable in development for easier debugging
  
  hsts: isProduction ? {
    maxAge: 31536000,
    includeSubDomains: true,
  } : false,
}));
```

## Headers Reference

| Header | Purpose |
|--------|---------|
| `Content-Security-Policy` | Controls resource loading |
| `Strict-Transport-Security` | Forces HTTPS |
| `X-Frame-Options` | Prevents clickjacking |
| `X-Content-Type-Options` | Prevents MIME sniffing |
| `X-XSS-Protection` | Browser XSS filter |
| `Referrer-Policy` | Controls referrer info |

---

## Examples

### Example 1: Next.js Middleware

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  
  return response;
}
```

### Example 2: CSP with Nonces

```typescript
import crypto from 'crypto';

app.use((req, res, next) => {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.locals.nonce = nonce;
  
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    `style-src 'self' 'nonce-${nonce}'`,
  ].join('; '));
  
  next();
});

// In template
<script nonce="<%= nonce %>">console.log('safe');</script>
```

---

## Edge Cases

### Case 1: Third-Party Scripts

```typescript
// Allow specific third-party scripts
contentSecurityPolicy: {
  directives: {
    scriptSrc: [
      "'self'",
      "https://www.google-analytics.com",
      "https://www.googletagmanager.com",
    ],
    imgSrc: ["'self'", "https://www.google-analytics.com"],
    connectSrc: ["'self'", "https://www.google-analytics.com"],
  },
}
```

### Case 2: Inline Styles for Libraries

```typescript
// Some libraries require unsafe-inline for styles
styleSrc: ["'self'", "'unsafe-inline'"], // Only if absolutely necessary

// Better: use hash for specific inline styles
styleSrc: ["'self'", "'sha256-abc123...'"],
```

---

## Troubleshooting

### Issue 1: CSP Blocking Resources

**Symptom**: Console errors about blocked resources

**Solution**: Use report-only mode first:

```typescript
res.setHeader('Content-Security-Policy-Report-Only', cspPolicy);
```

### Issue 2: HSTS Causing Issues in Development

**Symptom**: Can't access localhost over HTTP

**Solution**: Disable HSTS in development:

```typescript
hsts: process.env.NODE_ENV === 'production'
```

### Issue 3: Frame Embedding Not Working

**Symptom**: Page can't be embedded in iframe

**Solution**: Configure frame-ancestors:

```typescript
frameguard: false, // Disable X-Frame-Options
contentSecurityPolicy: {
  directives: {
    frameAncestors: ["'self'", "https://trusted-site.com"],
  },
}
```

---

## Best Practices

1. **Start strict, relax as needed** - Begin with restrictive CSP
2. **Use report-uri** - Monitor CSP violations before enforcing
3. **Enable HSTS preload** - Submit to browser preload lists
4. **Test headers** - Use securityheaders.com
5. **Use nonces over unsafe-inline** - More secure for scripts
6. **Separate dev/prod configs** - Stricter in production

---

## Success Criteria

- [ ] Helmet middleware configured
- [ ] CSP directives defined
- [ ] HSTS enabled for production
- [ ] Headers verified with security scanner
- [ ] No unsafe-inline without nonces
- [ ] Report endpoint configured

---

## References

- [Helmet.js Docs](https://helmetjs.github.io/)
- [MDN Security Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers#security)
- [Security Headers Scanner](https://securityheaders.com/)

