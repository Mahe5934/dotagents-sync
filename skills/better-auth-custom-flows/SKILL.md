---
name: better-auth-custom-flows
description: Implement flexible authentication with Better-Auth library. Covers custom login flows, multi-provider setup, session management, and extensible auth patterns. Use when needing lightweight, customizable auth without vendor lock-in.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [better-auth, authentication, custom-flows, lightweight]
allowed-tools: Bash(npm:*) Read Write
---

# Better-Auth Custom Flows

## When to use this skill

Use this skill when implementing lightweight, customizable authentication with Better-Auth.

**Primary Use Cases:**
- Custom authentication flows beyond standard OAuth
- Lightweight auth without framework-specific dependencies
- Self-hosted auth with full control
- Multi-framework support (Next.js, SvelteKit, Nuxt)

**Trigger Keywords**: Better-Auth, betterAuth, custom auth flow, lightweight authentication

**Related Skills**: `authjs-providers-setup`, `jwt-implementation`, `auth-provider-selection`

**When NOT to use**: When managed auth is preferred, complex enterprise SSO requirements

---

## Prerequisites

```bash
npm install better-auth
```

---

## Instructions

### Step 1: Configure Better-Auth

```typescript
// lib/auth.ts
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './prisma';

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // Update session every 24 hours
  },
});

export type Session = typeof auth.$Infer.Session;
```

### Step 2: Create API Handler

```typescript
// app/api/auth/[...all]/route.ts
import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

export const { POST, GET } = toNextJsHandler(auth);
```

### Step 3: Create Auth Client

```typescript
// lib/auth-client.ts
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
});

export const { signIn, signUp, signOut, useSession } = authClient;
```

### Step 4: Implement Auth UI

```typescript
'use client';
import { signIn, signUp, useSession } from '@/lib/auth-client';

export function AuthForm() {
  const { data: session } = useSession();
  
  if (session) return <div>Welcome, {session.user.name}</div>;
  
  return (
    <div>
      <button onClick={() => signIn.social({ provider: 'google' })}>
        Sign in with Google
      </button>
      
      <form onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        await signIn.email({
          email: form.get('email') as string,
          password: form.get('password') as string,
        });
      }}>
        <input name="email" type="email" required />
        <input name="password" type="password" required />
        <button type="submit">Sign In</button>
      </form>
    </div>
  );
}
```

---

## Examples

### Example 1: Custom Sign-Up with Metadata

```typescript
await signUp.email({
  email: 'user@example.com',
  password: 'securepassword',
  name: 'John Doe',
  data: {
    role: 'user',
    preferences: { theme: 'dark' },
  },
});
```

### Example 2: Server-Side Session Check

```typescript
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

export default async function ProtectedPage() {
  const session = await auth.api.getSession({
    headers: headers(),
  });
  
  if (!session) redirect('/login');
  
  return <div>Protected content for {session.user.email}</div>;
}
```

---

## Best Practices

1. **Enable Email Verification**: Set `requireEmailVerification: true` for production
2. **Configure Rate Limiting**: Use built-in rate limiting options
3. **Use Adapter for Database**: Match adapter to your ORM (Prisma, Drizzle)

---

## Success Criteria

- [ ] Auth endpoints respond correctly
- [ ] Session persists across requests
- [ ] OAuth providers redirect properly
- [ ] Email/password flow works

---

## References

- [Better-Auth Documentation](https://www.better-auth.com/)
- [Better-Auth GitHub](https://github.com/better-auth/better-auth)
