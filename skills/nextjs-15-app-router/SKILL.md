---
name: nextjs-15-app-router
description: Build Next.js 15 applications using the App Router with file-based routing, layouts, loading states, and error handling. Covers route groups, parallel routes, intercepting routes, and metadata generation. Use when building Next.js applications with modern routing patterns.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Next.js 15.0+, React 19, and TypeScript.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: frontend
  runtime: nodejs
  platform: vercel
  tags: [nextjs, app-router, routing, layouts, nextjs-15, react-19, file-routing]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Next.js 15 App Router

## When to use this skill

Use this skill when building Next.js 15 applications using the App Router for modern, file-based routing with React Server Components.

**Primary Use Cases:**
- Setting up Next.js 15 project with App Router
- Creating nested layouts and page structure
- Implementing loading and error states
- Using route groups for organization
- Setting up parallel and intercepting routes
- Generating dynamic metadata for SEO

**Trigger Keywords:**
Next.js 15, App Router, file-based routing, layouts, page.tsx, loading.tsx, error.tsx, route groups, parallel routes, intercepting routes, Next.js routing, dynamic routes

**Applicable Situations:**
- **New Next.js projects**: Setting up modern routing structure
- **Migration from Pages Router**: Converting to App Router patterns
- **Complex navigation**: Multi-level nested layouts
- **Dashboard applications**: Parallel routes for simultaneous content
- **E-commerce**: Product pages with dynamic routes
- **Blogs/CMS**: Content pages with metadata generation

**Related Skills:**
- `react-19-server-components` - Server Component patterns
- `nextjs-15-server-actions` - Form handling and mutations
- `nextjs-15-data-fetching` - Data fetching strategies

**When NOT to use:**
- Simple static sites without routing needs
- Projects requiring Pages Router compatibility
- Non-Next.js React applications (use React Router)

---

## Prerequisites

### Required Tools
- **Node.js** (version 18.17.0 or higher)
- **npm** (version 9.0.0+) or **pnpm** (8.0.0+)
- **Next.js** (version 15.0.0 or higher)

### Required Packages

```bash
# Create new Next.js 15 project
npx create-next-app@latest my-app --typescript --app --tailwind

# Or upgrade existing project
npm install next@15 react@19 react-dom@19
```

### Setup Steps

1. Create a new Next.js 15 project:
   ```bash
   npx create-next-app@latest my-app --typescript --app
   cd my-app
   ```

2. Verify App Router structure:
   ```
   app/
   ├── layout.tsx      # Root layout
   ├── page.tsx        # Home page
   ├── globals.css     # Global styles
   └── favicon.ico
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

---

## Instructions

### Step 1: Understand App Router File Conventions

The App Router uses special file names for routing behavior.

```
app/
├── layout.tsx          # Shared layout wrapper
├── page.tsx            # Route UI (renders at /)
├── loading.tsx         # Loading UI (Suspense fallback)
├── error.tsx           # Error boundary
├── not-found.tsx       # 404 page
├── template.tsx        # Re-mounted layout (optional)
├── default.tsx         # Parallel route fallback
│
├── blog/
│   ├── page.tsx        # /blog
│   ├── [slug]/
│   │   └── page.tsx    # /blog/hello-world
│   └── [...catchAll]/
│       └── page.tsx    # /blog/2024/01/post
│
├── (marketing)/        # Route group (no URL impact)
│   ├── about/
│   │   └── page.tsx    # /about
│   └── contact/
│       └── page.tsx    # /contact
│
└── @modal/             # Parallel route slot
    └── login/
        └── page.tsx
```

**Key conventions:**
- `page.tsx` - Makes a route publicly accessible
- `layout.tsx` - Wraps child pages, persists across navigation
- `loading.tsx` - Shows while page content loads
- `error.tsx` - Catches errors in route segment
- `(folder)` - Route group, organizes without affecting URL
- `[param]` - Dynamic route segment
- `[...slug]` - Catch-all route segment
- `@folder` - Named slot for parallel routes

### Step 2: Create Root and Nested Layouts

Layouts wrap pages and persist across navigation.

```tsx
// app/layout.tsx - Root layout (required)
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    template: '%s | My App',
    default: 'My App',
  },
  description: 'A Next.js 15 application',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <header className="bg-slate-900 text-white p-4">
          <nav className="max-w-7xl mx-auto flex gap-6">
            <a href="/" className="font-bold">Home</a>
            <a href="/blog">Blog</a>
            <a href="/dashboard">Dashboard</a>
          </nav>
        </header>

        <main className="max-w-7xl mx-auto p-4">
          {children}
        </main>

        <footer className="bg-slate-100 p-4 mt-8">
          <p className="text-center text-gray-600">
            &copy; {new Date().getFullYear()} My App
          </p>
        </footer>
      </body>
    </html>
  );
}
```

```tsx
// app/dashboard/layout.tsx - Nested layout
import { Suspense } from 'react';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-6">
      <aside className="w-64 shrink-0">
        <Suspense fallback={<div>Loading sidebar...</div>}>
          <Sidebar />
        </Suspense>
      </aside>

      <div className="flex-1">{children}</div>
    </div>
  );
}
```

**Why this step**: Layouts provide shared UI (headers, sidebars) that persists across navigation. The root layout is required and wraps the entire app.

### Step 3: Implement Dynamic Routes

Create routes with dynamic parameters.

```tsx
// app/blog/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { getPostBySlug, getAllPosts } from '@/lib/posts';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Generate static params for build-time generation
export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return { title: 'Post Not Found' };
  }

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author.name],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="prose lg:prose-xl mx-auto">
      <h1>{post.title}</h1>
      <p className="text-gray-600">
        By {post.author.name} on{' '}
        {new Date(post.publishedAt).toLocaleDateString()}
      </p>
      <div dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
}
```

```tsx
// app/products/[...categories]/page.tsx - Catch-all route
interface PageProps {
  params: Promise<{ categories: string[] }>;
}

export default async function CategoryPage({ params }: PageProps) {
  const { categories } = await params;
  // /products/electronics/phones/iphone -> ['electronics', 'phones', 'iphone']

  const categoryPath = categories.join(' > ');

  return (
    <div>
      <h1>Category: {categoryPath}</h1>
      <p>Breadcrumb: Home &gt; Products &gt; {categories.join(' > ')}</p>
    </div>
  );
}
```

**Why this step**: Dynamic routes handle variable URL segments. `generateStaticParams` enables static generation at build time.

### Step 4: Add Loading and Error States

Implement loading and error handling with special files.

```tsx
// app/dashboard/loading.tsx
export default function DashboardLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/3" />
      <div className="h-64 bg-gray-200 rounded" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-200 rounded" />
        ))}
      </div>
    </div>
  );
}
```

```tsx
// app/dashboard/error.tsx
'use client'; // Error boundaries must be Client Components

import { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error to monitoring service
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
      <h2 className="text-2xl font-bold text-red-600 mb-4">
        Something went wrong!
      </h2>
      <p className="text-gray-600 mb-6">
        {error.message || 'An unexpected error occurred'}
      </p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Try again
      </button>
    </div>
  );
}
```

```tsx
// app/not-found.tsx - Global 404 page
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <h2 className="text-2xl text-gray-600 mb-8">Page Not Found</h2>
      <p className="text-gray-500 mb-8 max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Go Home
      </Link>
    </div>
  );
}
```

**Why this step**: Loading and error files integrate with React Suspense and Error Boundaries automatically. They show appropriate UI during async operations or failures.

### Step 5: Use Route Groups for Organization

Route groups organize routes without affecting the URL structure.

```
app/
├── (marketing)/           # No /marketing in URL
│   ├── layout.tsx         # Marketing-specific layout
│   ├── page.tsx           # / (home page)
│   ├── about/
│   │   └── page.tsx       # /about
│   ├── pricing/
│   │   └── page.tsx       # /pricing
│   └── contact/
│       └── page.tsx       # /contact
│
├── (dashboard)/           # No /dashboard in URL
│   ├── layout.tsx         # Dashboard-specific layout
│   ├── dashboard/
│   │   └── page.tsx       # /dashboard
│   ├── settings/
│   │   └── page.tsx       # /settings
│   └── profile/
│       └── page.tsx       # /profile
│
└── (auth)/                # Auth routes group
    ├── layout.tsx         # Minimal auth layout
    ├── login/
    │   └── page.tsx       # /login
    └── register/
        └── page.tsx       # /register
```

```tsx
// app/(marketing)/layout.tsx
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="marketing-theme">
      <nav className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        {/* Marketing navigation */}
      </nav>
      {children}
    </div>
  );
}
```

```tsx
// app/(dashboard)/layout.tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="dashboard-layout flex">
      <aside className="w-64 bg-gray-900 text-white min-h-screen">
        {/* Dashboard sidebar */}
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
```

**Why this step**: Route groups allow different layouts for different sections without affecting URLs. They are perfect for separating authenticated and public routes.

---

## Examples

### Example 1: E-commerce Product Routes

**Scenario**: Build product catalog with categories and product details.

```
app/
├── products/
│   ├── page.tsx                    # /products (listing)
│   ├── layout.tsx                  # Shared product layout
│   ├── loading.tsx                 # Loading skeleton
│   ├── [category]/
│   │   ├── page.tsx                # /products/electronics
│   │   └── [productId]/
│   │       ├── page.tsx            # /products/electronics/iphone-15
│   │       ├── loading.tsx         # Product loading
│   │       └── reviews/
│   │           └── page.tsx        # /products/.../reviews
```

```tsx
// app/products/[category]/[productId]/page.tsx
import { notFound } from 'next/navigation';
import AddToCart from '@/components/AddToCart';
import { getProduct, getRelatedProducts } from '@/lib/products';

interface PageProps {
  params: Promise<{
    category: string;
    productId: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { productId } = await params;
  const product = await getProduct(productId);

  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { category, productId } = await params;
  const product = await getProduct(productId);

  if (!product || product.category !== category) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(category, productId);

  return (
    <div className="grid md:grid-cols-2 gap-12">
      <div>
        <img
          src={product.image}
          alt={product.name}
          className="w-full rounded-lg"
        />
      </div>

      <div>
        <nav className="text-sm text-gray-500 mb-4">
          <a href="/products">Products</a>
          {' > '}
          <a href={`/products/${category}`}>{category}</a>
          {' > '}
          <span>{product.name}</span>
        </nav>

        <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
        <p className="text-2xl font-semibold mb-4">
          ${product.price.toFixed(2)}
        </p>
        <p className="text-gray-600 mb-8">{product.description}</p>

        <AddToCart productId={productId} />

        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4">Related Products</h2>
          <div className="grid grid-cols-3 gap-4">
            {relatedProducts.map((p) => (
              <a
                key={p.id}
                href={`/products/${category}/${p.id}`}
                className="block"
              >
                <img src={p.image} alt={p.name} className="rounded" />
                <p className="mt-2 font-medium">{p.name}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
```

### Example 2: Parallel Routes for Dashboard

**Scenario**: Show multiple independent panels that load in parallel.

```
app/dashboard/
├── layout.tsx
├── page.tsx
├── @analytics/
│   ├── page.tsx           # Analytics panel
│   ├── loading.tsx
│   └── default.tsx
├── @notifications/
│   ├── page.tsx           # Notifications panel
│   ├── loading.tsx
│   └── default.tsx
└── @activity/
    ├── page.tsx           # Activity feed panel
    ├── loading.tsx
    └── default.tsx
```

```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({
  children,
  analytics,
  notifications,
  activity,
}: {
  children: React.ReactNode;
  analytics: React.ReactNode;
  notifications: React.ReactNode;
  activity: React.ReactNode;
}) {
  return (
    <div className="dashboard-grid">
      <header className="col-span-3 bg-white shadow p-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </header>

      <main className="col-span-2 p-4">{children}</main>

      <aside className="p-4 space-y-6">
        <section className="bg-white rounded-lg shadow p-4">
          <h2 className="font-bold mb-4">Analytics</h2>
          {analytics}
        </section>

        <section className="bg-white rounded-lg shadow p-4">
          <h2 className="font-bold mb-4">Notifications</h2>
          {notifications}
        </section>
      </aside>

      <section className="col-span-3 bg-white rounded-lg shadow p-4">
        <h2 className="font-bold mb-4">Recent Activity</h2>
        {activity}
      </section>
    </div>
  );
}
```

```tsx
// app/dashboard/@analytics/page.tsx
async function getAnalytics() {
  await new Promise((r) => setTimeout(r, 1000)); // Simulate API call
  return {
    visitors: 12453,
    pageviews: 45231,
    bounceRate: 32.4,
  };
}

export default async function AnalyticsPanel() {
  const stats = await getAnalytics();

  return (
    <dl className="grid grid-cols-3 gap-4 text-center">
      <div>
        <dt className="text-gray-500 text-sm">Visitors</dt>
        <dd className="text-2xl font-bold">{stats.visitors.toLocaleString()}</dd>
      </div>
      <div>
        <dt className="text-gray-500 text-sm">Pageviews</dt>
        <dd className="text-2xl font-bold">{stats.pageviews.toLocaleString()}</dd>
      </div>
      <div>
        <dt className="text-gray-500 text-sm">Bounce Rate</dt>
        <dd className="text-2xl font-bold">{stats.bounceRate}%</dd>
      </div>
    </dl>
  );
}
```

**Why this works**: Parallel routes render simultaneously as named slots in the layout. Each has independent loading and error states.

---

## Edge Cases

### Case 1: Handling Missing Parallel Route Slots

**Scenario**: Navigation causes a parallel route slot to have no matching segment.

**Handling:**
```tsx
// app/dashboard/@modal/default.tsx
// Returns null when no modal is active
export default function ModalDefault() {
  return null;
}
```

### Case 2: Route Conflicts with Catch-All

**Scenario**: Dynamic route conflicts with specific route.

**Resolution:**
```
app/
├── blog/
│   ├── page.tsx            # /blog (listing)
│   ├── new/
│   │   └── page.tsx        # /blog/new (specific, takes priority)
│   └── [slug]/
│       └── page.tsx        # /blog/any-other-slug (dynamic)
```

Specific routes always take priority over dynamic routes.

---

## Troubleshooting

### Issue 1: Layout not re-rendering on navigation

**Symptom**: Shared layout state persists unexpectedly between routes.

**Solution**: Use `template.tsx` instead of `layout.tsx` for layouts that should remount:

```tsx
// app/dashboard/template.tsx
// Remounts on every navigation, unlike layout.tsx
export default function DashboardTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="fade-in">{children}</div>;
}
```

### Issue 2: Metadata not updating on dynamic routes

**Symptom**: Page title stays the same when navigating between dynamic routes.

**Solution**: Ensure `generateMetadata` is async and properly awaits params:

```tsx
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params; // Must await in Next.js 15
  // ...
}
```

---

## Best Practices

### 1. Use Route Groups for Clean Organization

Organize routes by feature or authentication requirement without URL impact.

### 2. Implement Loading States Everywhere

Add `loading.tsx` to every route segment for better UX during navigation.

### 3. Handle Errors Gracefully

Use `error.tsx` boundaries with recovery options and error logging.

---

## Success Criteria

- [ ] File-based routing structure follows conventions
- [ ] Layouts persist correctly across navigation
- [ ] Loading states show during async operations
- [ ] Error boundaries catch and display errors
- [ ] Metadata generates correctly for SEO
- [ ] Dynamic routes use `await params` pattern

---

## References

### Official Documentation
- [Next.js App Router](https://nextjs.org/docs/app)
- [Routing Fundamentals](https://nextjs.org/docs/app/building-your-application/routing)
- [File Conventions](https://nextjs.org/docs/app/api-reference/file-conventions)

### Related Skills
- [react-19-server-components](../react-19-server-components/SKILL.md)
- [nextjs-15-server-actions](../nextjs-15-server-actions/SKILL.md)
- [nextjs-15-data-fetching](../nextjs-15-data-fetching/SKILL.md)
