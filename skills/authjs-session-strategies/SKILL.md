---
name: authjs-session-strategies
description: Implement session management strategies with Auth.js (NextAuth v5). Covers JWT vs database sessions, session callbacks, token rotation, and security best practices. Use when configuring Auth.js session handling.
license: Apache-2.0
compatibility: Auth.js 5.x (NextAuth v5), Next.js 14+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: auth
  tags: [authjs, nextauth, sessions, jwt, authentication]
allowed-tools: Bash(npm:*) Read Write
---

# Auth.js Session Strategies

## When to use this skill

Use when implementing session management with Auth.js, choosing between JWT and database sessions.

**Primary Use Cases:**
- Configuring JWT or database sessions
- Implementing session callbacks
- Token refresh strategies
- Session security hardening

**Trigger Keywords:** Auth.js session, NextAuth session, JWT session, session callback, session strategy

## Prerequisites

```bash
npm install next-auth@beta
```

## Instructions

### Step 1: JWT Strategy (Default)

```typescript
// auth.ts
import NextAuth from 'next-auth';

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      
      // Session update
      if (trigger === 'update' && session) {
        token.name = session.name;
      }
      
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as string;
      return session;
    }
  }
});
```

### Step 2: Database Strategy

```typescript
// auth.ts
import NextAuth from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './lib/prisma';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: 'database' },
  callbacks: {
    async session({ session, user }) {
      session.user.id = user.id;
      session.user.role = user.role;
      return session;
    }
  }
});
```

### Step 3: Session Configuration

```typescript
export const { handlers, auth } = NextAuth({
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60    // 24 hours (refresh session)
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60
  }
});
```

### Step 4: Type Augmentation

```typescript
// types/next-auth.d.ts
import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession['user'];
  }
  
  interface User {
    role: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
  }
}
```

### Step 5: Access Session

```typescript
// Server Component
import { auth } from '@/auth';

export default async function Page() {
  const session = await auth();
  if (!session) redirect('/login');
  return <div>Hello {session.user.name}</div>;
}

// Client Component
'use client';
import { useSession } from 'next-auth/react';

export function Profile() {
  const { data: session, status } = useSession();
  if (status === 'loading') return <div>Loading...</div>;
  if (!session) return <div>Not signed in</div>;
  return <div>{session.user.name}</div>;
}
```

### Step 6: Session Update

```typescript
'use client';
import { useSession } from 'next-auth/react';

export function UpdateProfile() {
  const { update } = useSession();
  
  const handleUpdate = async () => {
    await update({ name: 'New Name' });
  };
  
  return <button onClick={handleUpdate}>Update</button>;
}
```

## JWT vs Database Sessions

| Aspect | JWT | Database |
|--------|-----|----------|
| Scalability | Stateless, scales easily | Requires DB queries |
| Revocation | Cannot revoke immediately | Instant revocation |
| Data size | Limited by cookie size | Unlimited |
| Performance | Faster (no DB lookup) | DB query per request |

## Best Practices

1. **Use JWT for most apps** - Simpler and more scalable
2. **Database for sensitive apps** - When instant revocation needed
3. **Type your session** - Extend types for custom fields
4. **Keep tokens small** - Store IDs, fetch data when needed

## Success Criteria

- [ ] Session strategy chosen appropriately
- [ ] Callbacks extend session data
- [ ] Types properly augmented
- [ ] Session accessible in components

## References

- [Auth.js Sessions](https://authjs.dev/concepts/session-strategies)
- [Auth.js Callbacks](https://authjs.dev/reference/callbacks)
