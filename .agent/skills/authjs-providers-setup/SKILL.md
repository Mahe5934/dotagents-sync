---
name: authjs-providers-setup
description: Configure Auth.js (NextAuth v5) authentication providers in Next.js applications. Covers OAuth providers, credentials, database adapters, and session management. Use when implementing self-hosted authentication with Google, GitHub, Discord, or custom credential providers.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Next.js 14+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: security
  runtime: nodejs
  platform: multi
  tags: [authjs, nextauth, oauth, authentication, providers, session]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Auth.js Providers Setup

## When to use this skill

Use this skill when implementing self-hosted authentication in Next.js using Auth.js (NextAuth v5).

**Primary Use Cases:**
- Self-hosted OAuth authentication (Google, GitHub, Discord)
- Custom credentials-based login
- Database-backed session management
- Applications requiring full control over auth flow

**Trigger Keywords**: Auth.js, NextAuth, NextAuth v5, OAuth provider, signIn, signOut, getServerSession, auth()

**Applicable Situations:**
- Self-hosted auth without third-party services
- Custom login flows with credentials
- Integration with existing user databases

**Related Skills**: `clerk-integration`, `jwt-implementation`, `oauth-pkce-flow`

**When NOT to use**: When you need managed auth (use Clerk), for non-Next.js apps

---

## Prerequisites

### Required Packages
```bash
npm install next-auth@beta @auth/core
npm install @auth/prisma-adapter # If using Prisma
```

### Environment Setup
```bash
# .env.local
AUTH_SECRET=$(npx auth secret)
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_client_secret
```

---

## Instructions

### Step 1: Create Auth Configuration

```typescript
// auth.ts
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import GitHub from 'next-auth/providers/github';
import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });
        
        if (!user || !user.password) return null;
        
        const valid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );
        
        return valid ? user : null;
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/sign-in',
    error: '/auth/error',
  },
});
```

### Step 2: Create API Route Handler

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/auth';

export const { GET, POST } = handlers;
```

### Step 3: Add Middleware

```typescript
// middleware.ts
import { auth } from '@/auth';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isProtected = req.nextUrl.pathname.startsWith('/dashboard');
  
  if (isProtected && !isLoggedIn) {
    return Response.redirect(new URL('/sign-in', req.url));
  }
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

### Step 4: Create Sign-In Page

```typescript
// app/sign-in/page.tsx
import { signIn } from '@/auth';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md space-y-4 p-8">
        <h1 className="text-2xl font-bold">Sign In</h1>
        
        <form action={async () => {
          'use server';
          await signIn('google', { redirectTo: '/dashboard' });
        }}>
          <button className="w-full rounded bg-blue-600 py-2 text-white">
            Continue with Google
          </button>
        </form>
        
        <form action={async () => {
          'use server';
          await signIn('github', { redirectTo: '/dashboard' });
        }}>
          <button className="w-full rounded bg-gray-800 py-2 text-white">
            Continue with GitHub
          </button>
        </form>
      </div>
    </div>
  );
}
```

### Step 5: Access Session Data

```typescript
// Server Component
import { auth } from '@/auth';

export default async function DashboardPage() {
  const session = await auth();
  
  if (!session?.user) {
    redirect('/sign-in');
  }
  
  return <h1>Welcome, {session.user.name}</h1>;
}

// Client Component
'use client';
import { useSession } from 'next-auth/react';

export function UserInfo() {
  const { data: session, status } = useSession();
  
  if (status === 'loading') return <div>Loading...</div>;
  if (!session) return <div>Not signed in</div>;
  
  return <div>{session.user?.name}</div>;
}
```

---

## Examples

### Example 1: SessionProvider Setup

```typescript
// app/providers.tsx
'use client';
import { SessionProvider } from 'next-auth/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

// app/layout.tsx
import { Providers } from './providers';

export default function RootLayout({ children }) {
  return (
    <html><body><Providers>{children}</Providers></body></html>
  );
}
```

### Example 2: Sign Out Button

```typescript
import { signOut } from '@/auth';

export function SignOutButton() {
  return (
    <form action={async () => {
      'use server';
      await signOut({ redirectTo: '/' });
    }}>
      <button type="submit">Sign Out</button>
    </form>
  );
}
```

---

## Edge Cases

### Case 1: OAuth Account Linking
**Handling**: Configure `allowDangerousEmailAccountLinking: true` cautiously for same-email linking.

### Case 2: Credentials with Database Sessions
**Handling**: Credentials provider requires JWT strategy. Use `session: { strategy: 'jwt' }`.

---

## Troubleshooting

### Issue: NEXTAUTH_URL Missing
**Solution**: Set `AUTH_URL` or `NEXTAUTH_URL` to your app's URL in production.

### Issue: OAuth Callback Error
**Solution**: Verify redirect URIs match exactly in provider console and app config.

---

## Best Practices

1. **Use JWT Strategy with Credentials**: Database sessions don't work with credentials
2. **Secure AUTH_SECRET**: Generate with `npx auth secret`, never commit
3. **Add Prisma Adapter**: For persistent sessions and account linking

---

## Success Criteria

- [ ] Auth configuration exports handlers correctly
- [ ] OAuth providers redirect and callback work
- [ ] Session accessible in server and client components
- [ ] Protected routes redirect unauthenticated users

---

## References

- [Auth.js Documentation](https://authjs.dev)
- [NextAuth.js Migration Guide](https://authjs.dev/getting-started/migrating-to-v5)
