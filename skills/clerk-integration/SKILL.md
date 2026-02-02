---
name: clerk-integration
description: Integrate Clerk authentication into React and Next.js applications. Covers setup, configuration, protected routes, user management, and session handling. Use when implementing managed authentication with pre-built UI components, MFA support, or SSO capabilities.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 18+, Next.js 14+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: security
  runtime: nodejs
  platform: multi
  tags: [clerk, authentication, react, nextjs, sso, mfa, managed-auth]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Clerk Integration

## When to use this skill

Use this skill when implementing authentication in React or Next.js applications using Clerk's managed authentication service.

**Primary Use Cases:**
- Adding user authentication to React/Next.js applications
- Implementing SSO (Social Sign-On) with minimal configuration
- Building applications requiring MFA without custom implementation
- Creating user profile management features

**Trigger Keywords**: Clerk, Clerk authentication, managed auth, @clerk/nextjs, ClerkProvider, SignIn, SignUp, UserButton

**Applicable Situations:**
- New project authentication setup
- Social authentication (Google, GitHub, Apple)
- Enterprise SSO with SAML/OIDC
- Multi-tenant apps with organizations

**Related Skills**: `authjs-providers-setup`, `jwt-implementation`, `nextjs-15-app-router`

**When NOT to use**: Self-hosted auth requirements, extremely cost-sensitive projects, non-JavaScript backends

---

## Prerequisites

### Required Packages
```bash
npm install @clerk/nextjs@^5.0.0
```

### Environment Setup
```bash
# .env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

---

## Instructions

### Step 1: Configure ClerkProvider

```typescript
// app/layout.tsx
import { ClerkProvider } from '@clerk/nextjs';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

### Step 2: Add Clerk Middleware

```typescript
// middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isProtectedRoute = createRouteMatcher(['/dashboard(.*)', '/api/protected(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)', '/(api|trpc)(.*)'],
};
```

### Step 3: Create Auth Pages

```typescript
// app/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn routing="path" path="/sign-in" />
    </div>
  );
}
```

### Step 4: Access User Data

```typescript
// Server Component
import { auth, currentUser } from '@clerk/nextjs/server';

export default async function DashboardPage() {
  const { userId } = await auth();
  const user = await currentUser();
  
  return <h1>Welcome, {user?.firstName}</h1>;
}

// Client Component
'use client';
import { useUser } from '@clerk/nextjs';

export function Profile() {
  const { user, isLoaded } = useUser();
  if (!isLoaded) return <div>Loading...</div>;
  return <div>{user?.fullName}</div>;
}
```

---

## Examples

### Example 1: Protected API Route

```typescript
// app/api/user/route.ts
import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const user = await currentUser();
  return NextResponse.json({ id: userId, email: user?.emailAddresses[0]?.emailAddress });
}
```

### Example 2: UserButton Component

```typescript
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';

export function Header() {
  return (
    <nav>
      <SignedIn>
        <UserButton afterSignOutUrl="/" />
      </SignedIn>
      <SignedOut>
        <SignInButton mode="modal" />
      </SignedOut>
    </nav>
  );
}
```

---

## Edge Cases

### Case 1: Session Expiration
**Handling**: Use `getToken()` for API calls; handle 401 responses by redirecting to sign-in.

### Case 2: Multiple Tabs
**Handling**: Clerk syncs sessions across tabs automatically. Listen for `storage` events for custom handling.

---

## Troubleshooting

### Issue: Missing publishableKey
**Solution**: Ensure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is set in `.env.local` and restart dev server.

### Issue: Middleware Not Protecting Routes
**Solution**: Verify `middleware.ts` is in project root and matcher patterns are correct.

---

## Best Practices

1. **Use Server Components**: Fetch user data server-side to eliminate loading states
2. **Protect at Middleware Level**: Never rely solely on client-side protection
3. **Store User ID in Database**: Link Clerk `user.id` to your application data

---

## Success Criteria

- [ ] ClerkProvider wraps application root
- [ ] Middleware protects configured routes
- [ ] Sign-in/sign-up pages render correctly
- [ ] API routes verify authentication

---

## References

- [Clerk Documentation](https://clerk.com/docs)
- [Clerk Next.js Quickstart](https://clerk.com/docs/quickstarts/nextjs)
