---
name: content-security-policy
description: Implement Content Security Policy (CSP) for web applications. Covers directive configuration, reporting, and Next.js/Express integration. Use when preventing XSS and injection attacks.
license: Apache-2.0
compatibility: Node.js 18+, any web framework.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: security
  runtime: nodejs
  platform: multi
  tags: [security, csp, xss, headers]
allowed-tools: Bash(npm:*) Read Write
---

# Content Security Policy

## When to use this skill

Use when implementing Content Security Policy headers to prevent XSS and data injection attacks.

**Trigger Keywords:** CSP, Content-Security-Policy, script-src, XSS prevention, nonce, hash

## Prerequisites

No additional packages required for basic CSP. For nonce generation:
```bash
npm install crypto  # Built into Node.js
```

## Instructions

### Step 1: Basic CSP Header

```typescript
// Express middleware
import { Request, Response, NextFunction } from 'express';

function cspMiddleware(req: Request, res: Response, next: NextFunction) {
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self' https://api.example.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '));
  
  next();
}

app.use(cspMiddleware);
```

### Step 2: Next.js CSP Configuration

```typescript
// next.config.js
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data:;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
`;

module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader.replace(/\n/g, ''),
          },
        ],
      },
    ];
  },
};
```

### Step 3: Using Nonces for Inline Scripts

```typescript
// middleware.ts (Next.js)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  
  const csp = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic';
    style-src 'self' 'nonce-${nonce}';
  `.replace(/\n/g, '');

  const response = NextResponse.next();
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('x-nonce', nonce);
  
  return response;
}
```

```tsx
// app/layout.tsx
import { headers } from 'next/headers';

export default function RootLayout({ children }) {
  const nonce = headers().get('x-nonce') ?? '';
  
  return (
    <html>
      <head>
        <script nonce={nonce}>
          {`console.log('Inline script with nonce')`}
        </script>
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### Step 4: CSP Reporting

```typescript
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "report-uri /api/csp-report",
  "report-to csp-endpoint",
].join('; ');

// Report endpoint
app.post('/api/csp-report', express.json({ type: 'application/csp-report' }), (req, res) => {
  console.log('CSP Violation:', req.body);
  // Log to monitoring service
  res.status(204).end();
});
```

## CSP Directives Reference

| Directive | Purpose |
|-----------|---------|
| `default-src` | Fallback for other directives |
| `script-src` | JavaScript sources |
| `style-src` | CSS sources |
| `img-src` | Image sources |
| `connect-src` | Fetch, XHR, WebSocket |
| `font-src` | Font file sources |
| `frame-src` | iframe sources |
| `frame-ancestors` | Who can embed this page |

---

## Edge Cases

### Case 1: Web Workers

```typescript
// Workers need separate CSP directive
contentSecurityPolicy: {
  directives: {
    workerSrc: ["'self'", "blob:"],
    childSrc: ["'self'", "blob:"],
  },
}
```

### Case 2: WebAssembly

```typescript
// Enable WebAssembly
contentSecurityPolicy: {
  directives: {
    scriptSrc: ["'self'", "'wasm-unsafe-eval'"],
  },
}
```

### Case 3: Strict CSP with Hash

```typescript
import crypto from 'crypto';

// Generate hash for inline script
const script = `console.log('hello')`;
const hash = crypto.createHash('sha256').update(script).digest('base64');

// Use hash in CSP
const csp = `script-src 'self' 'sha256-${hash}'`;
```

---

## Troubleshooting

### Issue 1: CSP Blocking Inline Styles

**Symptom**: Styles not applied, console shows CSP violation

**Solution**: Use style-src with nonce or unsafe-inline:

```typescript
styleSrc: ["'self'", "'nonce-ABC123'"],
// Or if nonce not possible
styleSrc: ["'self'", "'unsafe-inline'"], // Less secure
```

### Issue 2: Third-Party Widgets Breaking

**Symptom**: Payment widgets, maps, or embeds not loading

**Solution**: Add specific sources:

```typescript
frameSrc: ["'self'", "https://js.stripe.com", "https://maps.google.com"],
scriptSrc: ["'self'", "https://js.stripe.com"],
```

### Issue 3: report-uri Deprecation

**Symptom**: Browser warnings about report-uri

**Solution**: Use report-to with Reporting API:

```typescript
res.setHeader('Reporting-Endpoints', 'csp-endpoint="/api/csp-report"');
res.setHeader('Content-Security-Policy', [
  "default-src 'self'",
  "report-to csp-endpoint",
].join('; '));
```

---

## Best Practices

1. **Start with report-only** - Use `Content-Security-Policy-Report-Only` header first
2. **Use nonces over hashes** - More maintainable for dynamic content
3. **Avoid unsafe-inline** - Use nonces or hashes instead
4. **Test thoroughly** - CSP can break functionality
5. **Iterate gradually** - Add restrictions one at a time
6. **Monitor violations** - Set up reporting endpoint

---

## Success Criteria

- [ ] CSP header configured
- [ ] No 'unsafe-inline' without nonces
- [ ] Reporting endpoint set up
- [ ] Tested in all browsers
- [ ] Third-party resources whitelisted
- [ ] Workers and WebAssembly handled

---

## References

- [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [CSP Evaluator](https://csp-evaluator.withgoogle.com/)
- [Report-To Header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/report-to)

