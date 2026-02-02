---
name: jwt-implementation
description: Implement JWT-based authentication for stateless API security. Covers token generation, verification, refresh patterns, and security best practices. Use when building RESTful APIs requiring token-based authentication.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [jwt, authentication, tokens, stateless-auth, api-security]
allowed-tools: Bash(npm:*) Read Write
---

# JWT Implementation

## When to use this skill

Use this skill when implementing JWT-based authentication for stateless API security.

**Primary Use Cases:**
- Stateless API authentication
- Microservices authentication
- Mobile app backend authentication
- Session-less authentication systems

**Trigger Keywords**: JWT, JSON Web Token, access token, refresh token, bearer token, jsonwebtoken, jose

**Related Skills**: `fastify-api-design`, `express-api-design`, `oauth-pkce-flow`

**When NOT to use**: When session-based auth is preferred, when using managed auth providers

---

## Prerequisites

```bash
npm install jose bcryptjs
npm install --save-dev @types/bcryptjs
```

---

## Instructions

### Step 1: Token Generation

```typescript
// lib/jwt.ts
import { SignJWT, jwtVerify } from 'jose';

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET);
const ALG = 'HS256';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export async function createAccessToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime('15m')
    .setIssuer('your-app')
    .setAudience('your-app')
    .sign(SECRET);
}

export async function createRefreshToken(userId: string): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime('7d')
    .setIssuer('your-app')
    .sign(SECRET);
}
```

### Step 2: Token Verification

```typescript
export async function verifyToken(token: string): Promise<TokenPayload> {
  try {
    const { payload } = await jwtVerify(token, SECRET, {
      issuer: 'your-app',
      audience: 'your-app',
    });
    return payload as unknown as TokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}
```

### Step 3: Auth Middleware

```typescript
// middleware/auth.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/jwt';

export async function authMiddleware(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing token' }, { status: 401 });
  }
  
  const token = authHeader.substring(7);
  
  try {
    const payload = await verifyToken(token);
    
    // Add user to request headers for downstream use
    const headers = new Headers(request.headers);
    headers.set('x-user-id', payload.userId);
    headers.set('x-user-role', payload.role);
    
    return NextResponse.next({ headers });
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
```

### Step 4: Login Endpoint

```typescript
// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createAccessToken, createRefreshToken } from '@/lib/jwt';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const { email, password } = await request.json();
  
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
  
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
  
  const accessToken = await createAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  
  const refreshToken = await createRefreshToken(user.id);
  
  // Store refresh token hash in database
  await prisma.refreshToken.create({
    data: {
      token: await bcrypt.hash(refreshToken, 10),
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });
  
  return NextResponse.json({
    accessToken,
    refreshToken,
    expiresIn: 900, // 15 minutes
  });
}
```

---

## Examples

### Example 1: Token Refresh

```typescript
// app/api/auth/refresh/route.ts
export async function POST(request: Request) {
  const { refreshToken } = await request.json();
  
  try {
    const { payload } = await jwtVerify(refreshToken, SECRET);
    const userId = payload.userId as string;
    
    // Validate refresh token exists in database
    const stored = await prisma.refreshToken.findFirst({
      where: { userId, expiresAt: { gt: new Date() } },
    });
    
    if (!stored || !(await bcrypt.compare(refreshToken, stored.token))) {
      return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
    }
    
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const newAccessToken = await createAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    
    return NextResponse.json({ accessToken: newAccessToken, expiresIn: 900 });
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
```

### Example 2: Protected Route Usage

```typescript
// app/api/profile/route.ts
export async function GET(request: Request) {
  const userId = request.headers.get('x-user-id');
  
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true },
  });
  
  return NextResponse.json(user);
}
```

---

## Best Practices

1. **Short Access Token Expiry**: Use 15-30 minute lifetimes
2. **Secure Secret Storage**: Never commit JWT_SECRET, use environment variables
3. **Token Rotation**: Generate new refresh tokens on use

---

## Success Criteria

- [ ] Tokens generated with proper claims
- [ ] Verification rejects tampered/expired tokens
- [ ] Refresh flow works correctly
- [ ] Middleware protects routes

---

## References

- [Jose Library](https://github.com/panva/jose)
- [JWT Best Practices RFC](https://datatracker.ietf.org/doc/html/rfc8725)
