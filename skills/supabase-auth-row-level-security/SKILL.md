---
name: supabase-auth-row-level-security
description: Implement Supabase authentication with Row Level Security (RLS) policies. Covers auth setup, RLS policy design, and secure data access patterns. Use when building applications on Supabase that require per-user data isolation and security.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Supabase project.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: supabase
  category: security
  runtime: nodejs
  platform: multi
  tags: [supabase, authentication, rls, row-level-security, postgres]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Supabase Auth with Row Level Security

## When to use this skill

Use this skill when implementing authentication and data access control using Supabase Auth with PostgreSQL Row Level Security.

**Primary Use Cases:**
- Per-user data isolation in multi-tenant apps
- Secure database access without backend middleware
- Real-time subscriptions with auth-aware filtering
- Serverless applications with direct database access

**Trigger Keywords**: Supabase Auth, RLS, Row Level Security, supabase.auth, auth.users, policy, using clause

**Related Skills**: `postgres-schema-design`, `jwt-implementation`, `auth-provider-selection`

**When NOT to use**: When not using Supabase, when complex business logic requires backend validation

---

## Prerequisites

```bash
npm install @supabase/supabase-js @supabase/ssr
```

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

---

## Instructions

### Step 1: Create Supabase Client

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createServerSupabaseClient() {
  const cookieStore = await cookies();
  
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}
```

### Step 2: Create RLS Policies

```sql
-- Enable RLS on tables
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own posts
CREATE POLICY "Users can read own posts"
  ON posts FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own posts
CREATE POLICY "Users can insert own posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own posts
CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own posts
CREATE POLICY "Users can delete own posts"
  ON posts FOR DELETE
  USING (auth.uid() = user_id);

-- Policy: Public read access
CREATE POLICY "Anyone can read public posts"
  ON posts FOR SELECT
  USING (is_public = true);
```

### Step 3: Implement Authentication

```typescript
// Sign Up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
});

// Sign In
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123',
});

// Sign In with OAuth
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: `${origin}/auth/callback` },
});

// Get Current User
const { data: { user } } = await supabase.auth.getUser();
```

### Step 4: Query with RLS

```typescript
// Queries automatically filtered by RLS policies
const { data: posts, error } = await supabase
  .from('posts')
  .select('*')
  .order('created_at', { ascending: false });

// Insert (RLS validates user_id matches auth.uid())
const { data, error } = await supabase
  .from('posts')
  .insert({ title: 'New Post', user_id: user.id });
```

---

## Examples

### Example 1: Auth Callback Handler

```typescript
// app/auth/callback/route.ts
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  
  if (code) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.exchangeCodeForSession(code);
  }
  
  return NextResponse.redirect(new URL('/dashboard', request.url));
}
```

### Example 2: Protected Server Component

```typescript
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: posts } = await supabase.from('posts').select('*');
  
  return <PostList posts={posts} />;
}
```

---

## Edge Cases

### Case 1: Service Role Bypass
**Handling**: Service role key bypasses RLS. Only use server-side with extreme caution.

### Case 2: Realtime with RLS
**Handling**: Enable Realtime and RLS filters subscriptions automatically by policy.

---

## Best Practices

1. **Always Enable RLS**: Never leave tables without RLS in production
2. **Test Policies**: Use Supabase SQL editor to test policies with different roles
3. **Use auth.uid()**: Standard function to get authenticated user ID in policies

---

## Success Criteria

- [ ] RLS enabled on all user-facing tables
- [ ] Policies cover SELECT, INSERT, UPDATE, DELETE
- [ ] Auth flow redirects correctly
- [ ] Unauthenticated users cannot access protected data

---

## References

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
