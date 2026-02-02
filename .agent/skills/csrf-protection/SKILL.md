---
name: csrf-protection
description: Implement CSRF (Cross-Site Request Forgery) protection for web applications. Covers token-based protection, SameSite cookies, and double-submit patterns. Use when building forms or APIs that modify server state.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [csrf, security, tokens, forms, cookies]
allowed-tools: Bash(npm:*) Read Write
---

# CSRF Protection

## When to use this skill

Use this skill when implementing CSRF protection for stateful web applications.

**Primary Use Cases:**
- Form submissions with cookies
- Authenticated API requests
- State-changing operations
- Session-based applications

**Trigger Keywords**: CSRF, cross-site request forgery, CSRF token, double-submit, SameSite cookie

**Related Skills**: `security-headers-helmet`, `cors-configuration`, `jwt-implementation`

---

## Prerequisites

```bash
npm install csrf-csrf
# Or for Express
npm install csurf
```

---

## Instructions

### Step 1: Double Submit Cookie Pattern

```typescript
// lib/csrf.ts
import { doubleCsrf } from 'csrf-csrf';

export const {
  generateToken,
  doubleCsrfProtection,
  invalidCsrfTokenError,
} = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET!,
  cookieName: 'csrf-token',
  cookieOptions: {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  },
  size: 64,
  ignoredMethods: ['GET', 'HEAD', 'OPTIONS'],
});
```

### Step 2: Express Middleware

```typescript
import express from 'express';
import { doubleCsrfProtection, generateToken } from './lib/csrf';

const app = express();

// Apply CSRF protection to all routes
app.use(doubleCsrfProtection);

// Endpoint to get CSRF token for forms
app.get('/api/csrf-token', (req, res) => {
  res.json({ csrfToken: generateToken(req, res) });
});

// Protected endpoint
app.post('/api/transfer', (req, res) => {
  // CSRF validated automatically by middleware
  // Process transfer
  res.json({ success: true });
});
```

### Step 3: SameSite Cookie Strategy

```typescript
// Modern approach - rely on SameSite cookies
import { serialize } from 'cookie';

export function setSessionCookie(res: Response, sessionId: string) {
  const cookie = serialize('session', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict', // Prevents CSRF
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  
  res.headers.set('Set-Cookie', cookie);
}
```

### Step 4: Next.js Implementation

```typescript
// app/api/csrf/route.ts
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET() {
  const token = crypto.randomBytes(32).toString('hex');
  
  const response = NextResponse.json({ csrfToken: token });
  
  response.cookies.set('csrf-token', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
  });
  
  return response;
}

// Validation middleware
export function validateCsrf(request: Request, cookieToken: string) {
  const headerToken = request.headers.get('x-csrf-token');
  
  if (!headerToken || !cookieToken || headerToken !== cookieToken) {
    throw new Error('Invalid CSRF token');
  }
}
```

---

## Examples

### Example 1: React Form with CSRF

```typescript
'use client';
import { useEffect, useState } from 'react';

export function SecureForm() {
  const [csrfToken, setCsrfToken] = useState('');
  
  useEffect(() => {
    fetch('/api/csrf')
      .then(res => res.json())
      .then(data => setCsrfToken(data.csrfToken));
  }, []);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
      },
      credentials: 'include',
      body: JSON.stringify({ data: 'value' }),
    });
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input type="hidden" name="_csrf" value={csrfToken} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## Best Practices

1. **Use SameSite=Strict**: Primary defense against CSRF
2. **Token Per Session**: Generate new token each session
3. **Validate on Server**: Never trust client-only validation

---

## Success Criteria

- [ ] CSRF tokens generated securely
- [ ] Tokens validated on state-changing requests
- [ ] SameSite cookies configured
- [ ] Invalid tokens rejected with 403

---

## References

- [OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
