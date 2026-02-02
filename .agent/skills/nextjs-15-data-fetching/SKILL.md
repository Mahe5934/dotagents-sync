---
name: nextjs-15-data-fetching
description: Implement data fetching patterns in Next.js 15 App Router with Server Components, streaming, and caching. Covers fetch, Suspense, parallel data loading, and revalidation strategies. Use when loading data in Next.js applications.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Next.js 15+, React 19+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: frontend
  runtime: nodejs
  platform: vercel
  tags: [nextjs, data-fetching, caching, streaming, suspense]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Next.js 15 Data Fetching

## When to use this skill

Use this skill when fetching data in Next.js 15 applications, whether from databases, APIs, or other data sources.

**Primary Use Cases:**
- Loading data in Server Components
- Implementing streaming with Suspense
- Configuring cache and revalidation
- Parallel and sequential data fetching
- Static and dynamic data strategies

**Trigger Keywords:**
Next.js fetch, data fetching, Server Components data, Suspense streaming, cache revalidation, ISR, SSG, SSR, dynamic rendering, static generation

**When NOT to use:**
- For mutations (use Server Actions)
- For real-time data (use WebSockets)
- For client-only data (use TanStack Query)

---

## Prerequisites

### Required Packages
```bash
npm install next@latest react@latest
```

---

## Instructions

### Step 1: Basic Server Component Fetching

```typescript
// app/users/page.tsx
import { Suspense } from 'react';

// Data fetching function
async function getUsers() {
  const res = await fetch('https://api.example.com/users', {
    next: { revalidate: 3600 } // Revalidate every hour
  });
  
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
}

// Server Component - fetches data directly
export default async function UsersPage() {
  const users = await getUsers();

  return (
    <div>
      <h1>Users</h1>
      <ul>
        {users.map((user: { id: string; name: string }) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

### Step 2: Streaming with Suspense

```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react';

async function Analytics() {
  const data = await fetch('https://api.example.com/analytics', {
    next: { revalidate: 60 }
  }).then(r => r.json());
  
  return <div>Views: {data.views}</div>;
}

async function RecentOrders() {
  const orders = await fetch('https://api.example.com/orders', {
    next: { revalidate: 30 }
  }).then(r => r.json());
  
  return (
    <ul>
      {orders.map((order: { id: string }) => (
        <li key={order.id}>Order {order.id}</li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      
      <Suspense fallback={<div>Loading analytics...</div>}>
        <Analytics />
      </Suspense>
      
      <Suspense fallback={<div>Loading orders...</div>}>
        <RecentOrders />
      </Suspense>
    </div>
  );
}
```

### Step 3: Parallel Data Fetching

```typescript
// app/product/[id]/page.tsx
async function getProduct(id: string) {
  const res = await fetch(`https://api.example.com/products/${id}`);
  return res.json();
}

async function getReviews(productId: string) {
  const res = await fetch(`https://api.example.com/products/${productId}/reviews`);
  return res.json();
}

async function getRelated(productId: string) {
  const res = await fetch(`https://api.example.com/products/${productId}/related`);
  return res.json();
}

export default async function ProductPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;
  
  // Parallel fetching - all requests start simultaneously
  const [product, reviews, related] = await Promise.all([
    getProduct(id),
    getReviews(id),
    getRelated(id),
  ]);

  return (
    <div>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      
      <h2>Reviews ({reviews.length})</h2>
      <h2>Related Products ({related.length})</h2>
    </div>
  );
}
```

### Step 4: Caching Strategies

```typescript
// Force cache (default for GET requests)
fetch('https://api.example.com/data', { cache: 'force-cache' });

// No caching - always fresh
fetch('https://api.example.com/data', { cache: 'no-store' });

// Time-based revalidation (ISR)
fetch('https://api.example.com/data', { 
  next: { revalidate: 3600 } // Revalidate after 1 hour
});

// Tag-based revalidation
fetch('https://api.example.com/posts', { 
  next: { tags: ['posts'] } 
});

// Revalidate by tag in Server Action
import { revalidateTag } from 'next/cache';
revalidateTag('posts');
```

### Step 5: Database Queries with Caching

```typescript
// lib/data.ts
import { unstable_cache } from 'next/cache';
import { db } from './db';

export const getUser = unstable_cache(
  async (id: string) => {
    return db.user.findUnique({ where: { id } });
  },
  ['user'], // Cache key prefix
  { 
    revalidate: 3600,
    tags: ['users'] 
  }
);

export const getPosts = unstable_cache(
  async (authorId: string) => {
    return db.post.findMany({ 
      where: { authorId },
      orderBy: { createdAt: 'desc' }
    });
  },
  ['posts'],
  { 
    revalidate: 60,
    tags: ['posts'] 
  }
);
```

---

## Examples

### Example 1: Dynamic Route with Loading State

```typescript
// app/posts/[slug]/page.tsx
import { notFound } from 'next/navigation';

async function getPost(slug: string) {
  const res = await fetch(`https://api.example.com/posts/${slug}`, {
    next: { revalidate: 60 }
  });
  
  if (!res.ok) return null;
  return res.json();
}

export default async function PostPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  
  if (!post) notFound();

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </article>
  );
}

// app/posts/[slug]/loading.tsx
export default function Loading() {
  return <div className="animate-pulse">Loading post...</div>;
}
```

### Example 2: Static Generation with Dynamic Params

```typescript
// app/blog/[slug]/page.tsx
export async function generateStaticParams() {
  const posts = await fetch('https://api.example.com/posts').then(r => r.json());
  
  return posts.map((post: { slug: string }) => ({
    slug: post.slug,
  }));
}

export default async function BlogPost({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params;
  const post = await fetch(`https://api.example.com/posts/${slug}`, {
    next: { revalidate: 3600 }
  }).then(r => r.json());

  return <article>{post.content}</article>;
}
```

---

## Best Practices

### 1. Fetch at the Component Level
```typescript
// Good - each component fetches its own data
async function UserProfile({ userId }: { userId: string }) {
  const user = await getUser(userId);
  return <div>{user.name}</div>;
}

// Avoid - prop drilling fetched data
```

### 2. Use Suspense for Streaming
```typescript
// Good - shows content as it loads
<Suspense fallback={<Skeleton />}>
  <SlowComponent />
</Suspense>
```

### 3. Cache Aggressively, Revalidate Strategically
```typescript
// Good - cache with appropriate revalidation
fetch(url, { next: { revalidate: 3600, tags: ['data'] } });
```

---

## Success Criteria

- [ ] Data fetches in Server Components
- [ ] Suspense boundaries for streaming
- [ ] Appropriate caching configuration
- [ ] Parallel fetching where possible
- [ ] Error and loading states handled

---

## References

- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)
- [Next.js Caching](https://nextjs.org/docs/app/building-your-application/caching)
