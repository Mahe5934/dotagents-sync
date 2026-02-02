---
name: react-19-server-components
description: Implement React 19 Server Components for optimized server-side rendering with zero client-side JavaScript overhead. Covers component composition, data fetching patterns, streaming, and integration with client components. Use when building React applications that need better performance, reduced bundle size, or server-side data access.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 19, and Next.js 15+ or compatible framework.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, server-components, rsc, nextjs, ssr, performance, streaming]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# React 19 Server Components

## When to use this skill

Use this skill when implementing React Server Components (RSC) in React 19 applications for optimized server-side rendering with zero client-side JavaScript overhead.

**Primary Use Cases:**
- Building React applications with improved initial load performance
- Reducing client-side JavaScript bundle size
- Accessing backend resources (databases, file systems) directly in components
- Implementing streaming server-side rendering
- Creating hybrid applications with server and client components

**Trigger Keywords:**
React Server Components, RSC, React 19, server-side rendering, SSR, async components, streaming SSR, use server, server actions, client components, bundle optimization

**Applicable Situations:**
- **Data-heavy pages**: Components that fetch and display data without interactivity
- **Static content rendering**: Blog posts, documentation, product listings
- **SEO-critical pages**: Content that must be server-rendered for search engines
- **Performance optimization**: Reducing JavaScript sent to the client
- **Backend integration**: Accessing databases, APIs, or file systems directly
- **Large applications**: Splitting code between server and client effectively

**Related Skills:**
- `nextjs-15-app-router` - Framework integration for Server Components
- `nextjs-15-data-fetching` - Data fetching patterns in Next.js
- `react-19-hooks-patterns` - Client-side React patterns
- `frontend-performance-optimization` - General performance strategies

**When NOT to use:**
- Components requiring immediate user interactivity (use Client Components)
- Real-time updates with WebSocket connections (use Client Components)
- Browser-only APIs (localStorage, geolocation, window object)
- Animation libraries that require client-side JavaScript (Framer Motion)
- Form handling with instant validation feedback

**Example User Queries:**
- "How do I create a Server Component in React 19?"
- "Reduce my React app bundle size with Server Components"
- "Fetch data in React without useEffect"
- "Mix Server and Client Components in Next.js"
- "Stream React components from the server"

---

## Prerequisites

### Required Tools
- **Node.js** (version 18.17.0 or higher)
- **npm** (version 9.0.0+) or **pnpm** (8.0.0+)
- **React** (version 19.0.0 or higher)
- **Next.js** (version 15.0.0 or higher) or compatible RSC framework

### Required Packages

```bash
# Create new Next.js 15 project with React 19
npx create-next-app@latest my-app --typescript --tailwind --app

# Or upgrade existing project
npm install react@19 react-dom@19 next@15
```

### Environment Requirements
- **Operating System**: Linux, macOS, or Windows with WSL
- **Runtime**: Node.js 18+ (LTS recommended)
- **Memory**: Minimum 1GB RAM for development
- **Build System**: Next.js, Vite with RSC plugin, or custom RSC bundler

### Prior Knowledge
- Understanding of React component composition
- Familiarity with async/await and Promises
- Basic knowledge of server-side rendering concepts
- Understanding of hydration and client-side JavaScript execution

### Setup Steps

1. **Create a new Next.js 15 project**:
   ```bash
   npx create-next-app@latest my-rsc-app --typescript --app
   cd my-rsc-app
   ```

2. **Verify React 19 installation**:
   ```bash
   npm list react
   # Should show react@19.x.x
   ```

3. **Confirm App Router is enabled** (check `next.config.js`):
   ```javascript
   // next.config.js - App Router is default in Next.js 15
   /** @type {import('next').NextConfig} */
   const nextConfig = {};
   export default nextConfig;
   ```

4. **Start development server**:
   ```bash
   npm run dev
   # Open http://localhost:3000
   ```

---

## Instructions

### Step 1: Understand Server vs Client Components

Server Components are the default in React 19 with Next.js 15 App Router. They render on the server and send HTML to the client with zero JavaScript overhead.

```tsx
// app/components/ServerComponent.tsx
// This is a Server Component by default (no 'use client' directive)

interface User {
  id: number;
  name: string;
  email: string;
}

async function fetchUsers(): Promise<User[]> {
  const response = await fetch('https://jsonplaceholder.typicode.com/users', {
    cache: 'force-cache',
  });
  return response.json();
}

export default async function UserList() {
  // Direct database/API access - runs only on server
  const users = await fetchUsers();

  return (
    <section className="user-list">
      <h2>Team Members</h2>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

**Expected Output:**
```html
<!-- Server-rendered HTML sent to client -->
<section class="user-list">
  <h2>Team Members</h2>
  <ul>
    <li><strong>Leanne Graham</strong><span>Sincere@april.biz</span></li>
    <!-- More users... -->
  </ul>
</section>
```

**Why this step**: Server Components run exclusively on the server. The component function is async, fetches data, and returns JSX that is rendered to HTML. No JavaScript is sent to the client for this component.

### Step 2: Create Client Components for Interactivity

Client Components are needed for browser interactivity (event handlers, state, effects).

```tsx
// app/components/LikeButton.tsx
'use client'; // This directive marks it as a Client Component

import { useState } from 'react';

interface LikeButtonProps {
  initialCount: number;
  postId: string;
}

export default function LikeButton({ initialCount, postId }: LikeButtonProps) {
  const [count, setCount] = useState(initialCount);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = async () => {
    setIsLiked(!isLiked);
    setCount((prev) => (isLiked ? prev - 1 : prev + 1));

    // Optimistic update with server sync
    await fetch(`/api/posts/${postId}/like`, {
      method: 'POST',
      body: JSON.stringify({ liked: !isLiked }),
    });
  };

  return (
    <button
      onClick={handleLike}
      className={`like-button ${isLiked ? 'liked' : ''}`}
      aria-pressed={isLiked}
    >
      {isLiked ? '❤️' : '🤍'} {count} likes
    </button>
  );
}
```

**Why this step**: The `'use client'` directive tells React this component needs client-side JavaScript. It enables useState, useEffect, event handlers, and browser APIs. Only Client Components and their imports are included in the client bundle.

### Step 3: Compose Server and Client Components

Combine Server and Client Components for optimal performance.

```tsx
// app/posts/[id]/page.tsx
// Server Component (page files are Server Components by default)

import { notFound } from 'next/navigation';
import LikeButton from '@/components/LikeButton';
import CommentSection from '@/components/CommentSection';

interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  likes: number;
  createdAt: string;
}

async function getPost(id: string): Promise<Post | null> {
  const response = await fetch(`https://api.example.com/posts/${id}`, {
    next: { revalidate: 60 }, // ISR: revalidate every 60 seconds
  });

  if (!response.ok) return null;
  return response.json();
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PostPage({ params }: PageProps) {
  const { id } = await params;
  const post = await getPost(id);

  if (!post) {
    notFound();
  }

  return (
    <article className="post">
      <header>
        <h1>{post.title}</h1>
        <p className="meta">
          By {post.author} on {new Date(post.createdAt).toLocaleDateString()}
        </p>
      </header>

      {/* Server-rendered content */}
      <div className="content" dangerouslySetInnerHTML={{ __html: post.content }} />

      {/* Client Component for interactivity */}
      <footer>
        <LikeButton initialCount={post.likes} postId={post.id} />
        <CommentSection postId={post.id} />
      </footer>
    </article>
  );
}
```

**Why this step**: The page is a Server Component that fetches post data and renders static content. Interactive elements (LikeButton, CommentSection) are Client Components. This pattern minimizes JavaScript sent to the client while maintaining full interactivity.

### Step 4: Implement Streaming with Suspense

Use Suspense boundaries for streaming Server Component content.

```tsx
// app/dashboard/page.tsx
import { Suspense } from 'react';
import UserProfile from '@/components/UserProfile';
import RecentActivity from '@/components/RecentActivity';
import Analytics from '@/components/Analytics';

// Loading skeletons
function ProfileSkeleton() {
  return <div className="skeleton h-32 w-full animate-pulse bg-gray-200 rounded" />;
}

function ActivitySkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton h-16 w-full animate-pulse bg-gray-200 rounded" />
      ))}
    </div>
  );
}

function AnalyticsSkeleton() {
  return <div className="skeleton h-64 w-full animate-pulse bg-gray-200 rounded" />;
}

export default function DashboardPage() {
  return (
    <div className="dashboard grid gap-6 md:grid-cols-2">
      <section className="col-span-2">
        <Suspense fallback={<ProfileSkeleton />}>
          <UserProfile />
        </Suspense>
      </section>

      <section>
        <h2>Recent Activity</h2>
        <Suspense fallback={<ActivitySkeleton />}>
          <RecentActivity />
        </Suspense>
      </section>

      <section>
        <h2>Analytics</h2>
        <Suspense fallback={<AnalyticsSkeleton />}>
          <Analytics />
        </Suspense>
      </section>
    </div>
  );
}
```

```tsx
// app/components/RecentActivity.tsx
// Async Server Component that streams when ready

interface Activity {
  id: string;
  action: string;
  timestamp: string;
  user: string;
}

async function fetchActivity(): Promise<Activity[]> {
  // Simulate slow API
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const response = await fetch('https://api.example.com/activity', {
    cache: 'no-store',
  });
  return response.json();
}

export default async function RecentActivity() {
  const activities = await fetchActivity();

  return (
    <ul className="activity-list">
      {activities.map((activity) => (
        <li key={activity.id} className="activity-item">
          <span className="user">{activity.user}</span>
          <span className="action">{activity.action}</span>
          <time dateTime={activity.timestamp}>
            {new Date(activity.timestamp).toLocaleTimeString()}
          </time>
        </li>
      ))}
    </ul>
  );
}
```

**Expected Output:**
The page streams progressively - ProfileSkeleton appears first, then UserProfile streams in when ready. RecentActivity and Analytics stream independently as their data becomes available.

**Why this step**: Suspense enables streaming SSR. The shell renders immediately with loading states, then each async component streams in as it resolves. This improves perceived performance by showing content progressively.

### Step 5: Pass Data from Server to Client Components

Server Components can pass serializable data to Client Components as props.

```tsx
// app/products/page.tsx
// Server Component
import ProductGrid from '@/components/ProductGrid';
import ProductFilters from '@/components/ProductFilters';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

async function getProducts(): Promise<Product[]> {
  const response = await fetch('https://api.example.com/products', {
    next: { revalidate: 300 }, // Cache for 5 minutes
  });
  return response.json();
}

async function getCategories(): Promise<string[]> {
  const response = await fetch('https://api.example.com/categories');
  return response.json();
}

export default async function ProductsPage() {
  // Parallel data fetching
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <div className="products-page">
      <aside>
        {/* Client Component for interactive filtering */}
        <ProductFilters categories={categories} />
      </aside>

      <main>
        {/* Client Component that receives server-fetched data */}
        <ProductGrid initialProducts={products} />
      </main>
    </div>
  );
}
```

```tsx
// app/components/ProductGrid.tsx
'use client';

import { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

interface ProductGridProps {
  initialProducts: Product[];
}

export default function ProductGrid({ initialProducts }: ProductGridProps) {
  const searchParams = useSearchParams();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const categoryFilter = searchParams.get('category');
  const inStockOnly = searchParams.get('inStock') === 'true';

  const filteredProducts = useMemo(() => {
    let result = initialProducts;

    if (categoryFilter) {
      result = result.filter((p) => p.category === categoryFilter);
    }

    if (inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    return result.sort((a, b) =>
      sortOrder === 'asc' ? a.price - b.price : b.price - a.price
    );
  }, [initialProducts, categoryFilter, inStockOnly, sortOrder]);

  return (
    <div>
      <div className="controls">
        <button onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
          Sort by Price: {sortOrder === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      <div className="product-grid">
        {filteredProducts.map((product) => (
          <article key={product.id} className="product-card">
            <h3>{product.name}</h3>
            <p className="price">${product.price.toFixed(2)}</p>
            <p className={product.inStock ? 'in-stock' : 'out-of-stock'}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
```

**Why this step**: Server-fetched data is passed as props to Client Components. The products array is JSON-serializable and transfers from server to client. This pattern combines server-side data fetching efficiency with client-side interactivity.

---

## Examples

### Example 1: Blog Post with Comments

**Scenario**: Build a blog post page with server-rendered content and interactive comments.

**Input:**
```tsx
// app/blog/[slug]/page.tsx
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import CommentForm from '@/components/CommentForm';
import CommentList from '@/components/CommentList';
import ShareButtons from '@/components/ShareButtons';
import { getPostBySlug, getRelatedPosts } from '@/lib/posts';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) return { title: 'Post Not Found' };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = await getRelatedPosts(post.category, post.id);

  return (
    <article className="blog-post max-w-4xl mx-auto">
      {/* Server-rendered header */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
        <div className="flex items-center gap-4 text-gray-600">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            className="w-12 h-12 rounded-full"
          />
          <div>
            <p className="font-medium">{post.author.name}</p>
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          </div>
        </div>
      </header>

      {/* Server-rendered content */}
      <div
        className="prose prose-lg max-w-none mb-12"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* Client Component for sharing */}
      <ShareButtons url={`/blog/${slug}`} title={post.title} />

      {/* Related posts (Server Component) */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Related Posts</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {relatedPosts.map((related) => (
            <a key={related.id} href={`/blog/${related.slug}`} className="group">
              <img
                src={related.coverImage}
                alt={related.title}
                className="rounded-lg mb-2 group-hover:opacity-90 transition"
              />
              <h3 className="font-medium group-hover:text-blue-600">{related.title}</h3>
            </a>
          ))}
        </div>
      </section>

      {/* Comments section with streaming */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Comments</h2>
        <CommentForm postId={post.id} />
        <Suspense fallback={<div className="animate-pulse">Loading comments...</div>}>
          <CommentList postId={post.id} />
        </Suspense>
      </section>
    </article>
  );
}
```

**Expected Output:**
- Server-rendered post content loads instantly
- Share buttons hydrate for interactivity
- Comments stream in after initial paint
- SEO metadata generated from post data

**Explanation**: The page is a Server Component that fetches post data. Static content renders on the server. Client Components (ShareButtons, CommentForm) hydrate for interactivity. CommentList streams via Suspense.

**Why this works**: This pattern maximizes server rendering for SEO and performance while maintaining interactivity where needed. The page shell loads fast, comments stream when ready.

---

### Example 2: E-commerce Product Page with Cart

**Scenario**: Build a product page with server-rendered details and client-side cart management.

**Input:**
```tsx
// app/products/[id]/page.tsx
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import AddToCartButton from '@/components/AddToCartButton';
import ProductGallery from '@/components/ProductGallery';
import ProductReviews from '@/components/ProductReviews';
import { getProduct, getProductReviews } from '@/lib/products';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="product-page max-w-7xl mx-auto p-6">
      <div className="grid md:grid-cols-2 gap-12">
        {/* Client Component for interactive gallery */}
        <ProductGallery images={product.images} productName={product.name} />

        {/* Product details - Server rendered */}
        <div className="product-details">
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          <p className="text-gray-600 mb-4">{product.brand}</p>

          <div className="flex items-center gap-4 mb-6">
            <span className="text-2xl font-bold">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-gray-500 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <div className="mb-6">
            <span
              className={`px-3 py-1 rounded-full text-sm ${
                product.inStock
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <p className="text-gray-700 mb-8">{product.description}</p>

          {/* Client Component for cart interaction */}
          <AddToCartButton
            productId={product.id}
            productName={product.name}
            price={product.price}
            available={product.inStock}
          />

          {/* Specifications table - Server rendered */}
          <div className="mt-8">
            <h2 className="text-xl font-bold mb-4">Specifications</h2>
            <dl className="divide-y">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="flex py-3">
                  <dt className="w-1/3 font-medium text-gray-600">{key}</dt>
                  <dd className="w-2/3 text-gray-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Reviews with streaming */}
      <Suspense fallback={<ReviewsSkeleton />}>
        <ProductReviews productId={product.id} />
      </Suspense>
    </div>
  );
}

function ReviewsSkeleton() {
  return (
    <div className="mt-16 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-48 mb-6" />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-gray-200 rounded" />
        ))}
      </div>
    </div>
  );
}
```

```tsx
// app/components/AddToCartButton.tsx
'use client';

import { useState, useTransition } from 'react';
import { useCart } from '@/hooks/useCart';

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  price: number;
  available: boolean;
}

export default function AddToCartButton({
  productId,
  productName,
  price,
  available,
}: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();
  const { addItem } = useCart();

  const handleAddToCart = () => {
    startTransition(() => {
      addItem({
        id: productId,
        name: productName,
        price,
        quantity,
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <label htmlFor="quantity" className="font-medium">
          Quantity:
        </label>
        <select
          id="quantity"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="border rounded px-3 py-2"
          disabled={!available}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={handleAddToCart}
        disabled={!available || isPending}
        className={`w-full py-3 px-6 rounded-lg font-medium transition ${
          available
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isPending ? 'Adding...' : available ? 'Add to Cart' : 'Out of Stock'}
      </button>
    </div>
  );
}
```

**Expected Output:**
- Product details render instantly on server
- Image gallery is interactive (Client Component)
- Add to Cart button manages local cart state
- Reviews stream in progressively

**Production Considerations:**
- Use React cache() for deduplicating fetch requests
- Implement optimistic cart updates
- Add structured data for SEO (JSON-LD)
- Consider prefetching related products

---

## Edge Cases

### Case 1: Serialization Errors When Passing Props

**Scenario**: Passing non-serializable data (functions, Date objects, Maps) from Server to Client Components.

**Symptoms:**
- Error: "Only plain objects can be passed to Client Components"
- TypeError when hydrating component
- Functions become undefined on client

**Handling Strategy:**
```tsx
// WRONG - Functions cannot be passed to Client Components
async function ServerComponent() {
  const handleClick = () => console.log('clicked'); // This will fail
  return <ClientButton onClick={handleClick} />; // Error!
}

// CORRECT - Define handlers in Client Component
// Server Component
async function ServerComponent() {
  const data = await fetchData();
  // Pass only serializable data
  return <ClientButton productId={data.id} />;
}

// Client Component
'use client';
function ClientButton({ productId }: { productId: string }) {
  // Define handler here
  const handleClick = () => {
    console.log('clicked', productId);
  };
  return <button onClick={handleClick}>Click</button>;
}

// For Date objects, serialize to ISO string
async function ServerComponent() {
  const data = await fetchData();
  return (
    <ClientComponent
      createdAt={data.createdAt.toISOString()} // String, not Date
    />
  );
}
```

**Prevention:**
- Only pass JSON-serializable props to Client Components
- Convert Date objects to ISO strings
- Define functions inside Client Components
- Use Server Actions for server-side logic triggered by client

### Case 2: Accidental Client Bundle Bloat

**Scenario**: Importing large libraries in shared components causes unexpected bundle size increases.

**Root Cause**: When a Client Component imports a library, the entire library is bundled for the client even if only used by Server Components.

**Resolution:**
```tsx
// WRONG - Heavy library imported in shared component
// components/Chart.tsx
'use client';
import { Chart as ChartJS, registerables } from 'chart.js'; // 200KB!
ChartJS.register(...registerables);

// CORRECT - Code split heavy components
// components/ChartLazy.tsx
'use client';
import dynamic from 'next/dynamic';

const Chart = dynamic(
  () => import('./ChartImplementation'),
  {
    loading: () => <div className="h-64 animate-pulse bg-gray-200" />,
    ssr: false, // Disable SSR for browser-only library
  }
);

export default Chart;

// Better - Keep heavy processing on server
// app/analytics/page.tsx (Server Component)
import { processChartData } from '@/lib/analytics'; // Runs on server only

export default async function AnalyticsPage() {
  const chartData = await processChartData(); // Server-side processing
  return <Chart data={chartData} />; // Only send processed data to client
}
```

---

## Troubleshooting

### Issue 1: "async/await is not yet supported in Client Components"

**Symptom:**
```
Error: async/await is not yet supported in Client Components, only Server Components.
```

**Possible Causes:**
1. Added `'use client'` to a component that uses `async function`
2. Parent component marked as client but child needs server data

**Solution:**
```tsx
// WRONG
'use client';
export default async function MyComponent() { // async not allowed here
  const data = await fetchData();
}

// CORRECT - Keep async in Server Component, pass data down
// Server Component (no 'use client')
export default async function MyServerComponent() {
  const data = await fetchData();
  return <MyClientComponent data={data} />;
}

// Client Component
'use client';
export function MyClientComponent({ data }: { data: DataType }) {
  // Use passed data, no async here
  return <div>{data.name}</div>;
}
```

**Verification**: Remove `'use client'` directive or restructure component hierarchy.

### Issue 2: Hydration Mismatch Errors

**Symptom:**
```
Warning: Text content did not match. Server: "123" Client: "456"
```

**Possible Causes:**
1. Using `Date.now()` or `Math.random()` during render
2. Browser-only APIs accessed during SSR
3. Locale differences between server and client

**Solution:**
```tsx
'use client';
import { useState, useEffect } from 'react';

// WRONG - Causes hydration mismatch
function BadComponent() {
  return <span>{Date.now()}</span>; // Different on server vs client
}

// CORRECT - Use useEffect for client-only values
function GoodComponent() {
  const [timestamp, setTimestamp] = useState<number | null>(null);

  useEffect(() => {
    setTimestamp(Date.now());
  }, []);

  if (timestamp === null) {
    return <span>Loading...</span>; // Match server output
  }

  return <span>{timestamp}</span>;
}

// CORRECT - Suppress hydration for dynamic content
import { useId } from 'react';

function DynamicComponent() {
  return (
    <time suppressHydrationWarning dateTime={new Date().toISOString()}>
      {new Date().toLocaleTimeString()}
    </time>
  );
}
```

**Verification**: Check browser console for hydration warnings and fix mismatches.

### Issue 3: Cannot Import Server-Only Code in Client Component

**Symptom:**
```
Error: You're importing a component that needs server-only modules.
```

**Possible Causes:**
1. Client Component importing database library
2. Importing file system modules in client code
3. Using Node.js APIs in browser context

**Solution:**
```bash
# Install server-only package
npm install server-only
```

```tsx
// lib/db.ts - Mark as server-only
import 'server-only';
import { db } from './database';

export async function getUsers() {
  return db.query('SELECT * FROM users');
}

// Now importing this in a Client Component will throw a build error
// instead of a confusing runtime error
```

---

## Best Practices

### 1. Default to Server Components

**Why**: Server Components have zero client-side JavaScript overhead, improving performance and reducing bundle size.

**How:**
```tsx
// GOOD - Server Component by default
// No 'use client' directive, runs on server
export default async function ProductList() {
  const products = await db.products.findMany();
  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}
```

**Anti-pattern to avoid:**
```tsx
// BAD - Unnecessary client component
'use client'; // Don't add this unless you need interactivity!

export default function ProductList({ products }) {
  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}
```

**Production Impact**: Applications with 50%+ Server Components see 30-60% smaller JavaScript bundles and faster Time to Interactive.

### 2. Push Client Boundaries Down the Tree

**Why**: Minimizes the amount of JavaScript sent to the client by isolating interactivity to leaf components.

**How:**
```tsx
// GOOD - Only the button is a Client Component
// app/posts/page.tsx (Server Component)
export default async function PostsPage() {
  const posts = await getPosts();
  return (
    <div>
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.excerpt}</p>
          {/* Only this small component needs JS */}
          <LikeButton postId={post.id} />
        </article>
      ))}
    </div>
  );
}
```

**Anti-pattern to avoid:**
```tsx
// BAD - Entire page is a Client Component
'use client';
export default function PostsPage() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch('/api/posts').then(r => r.json()).then(setPosts);
  }, []);

  return (/* ... */);
}
```

**Production Impact**: Isolating Client Components reduces hydration time and improves First Input Delay (FID).

### 3. Use Parallel Data Fetching

**Why**: Avoids request waterfalls by fetching independent data in parallel.

**How:**
```tsx
// GOOD - Parallel fetching
export default async function DashboardPage() {
  // All requests start simultaneously
  const [user, posts, notifications] = await Promise.all([
    getUser(),
    getPosts(),
    getNotifications(),
  ]);

  return (
    <div>
      <UserCard user={user} />
      <PostList posts={posts} />
      <NotificationBell count={notifications.length} />
    </div>
  );
}
```

**Anti-pattern to avoid:**
```tsx
// BAD - Sequential fetching (waterfall)
export default async function DashboardPage() {
  const user = await getUser(); // Waits...
  const posts = await getPosts(); // Then waits...
  const notifications = await getNotifications(); // Then waits...
  // Total time = sum of all requests
}
```

**Production Impact**: Parallel fetching can reduce page load time by 50%+ for data-heavy pages.

---

## Success Criteria

**Functional Requirements:**
- [ ] Server Components render without client JavaScript
- [ ] Client Components hydrate correctly with interactivity
- [ ] Data flows correctly from Server to Client Components
- [ ] Streaming works with Suspense boundaries

**Non-Functional Requirements:**
- [ ] Performance: Time to First Byte (TTFB) under 200ms
- [ ] Bundle size: Client JS reduced by 30%+ vs full client rendering
- [ ] SEO: Content visible in page source without JavaScript

**Code Quality:**
- [ ] No `'use client'` on components that do not need it
- [ ] Parallel data fetching with Promise.all where applicable
- [ ] Proper error boundaries for failed Server Components
- [ ] TypeScript types for all component props

**Validation Commands:**
```bash
# Check bundle analysis
npm run build
npx @next/bundle-analyzer

# Verify server rendering
curl -s http://localhost:3000 | grep -c "<article"
# Should show count of server-rendered articles

# Check for hydration errors
npm run dev
# Open browser console, look for hydration warnings
```

---

## References

### Official Documentation
- [React Server Components RFC](https://github.com/reactjs/rfcs/blob/main/text/0188-server-components.md)
- [Next.js Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [React 19 Release Notes](https://react.dev/blog/2024/04/25/react-19)

### Additional Reading
- [Patterns for Server Components](https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns)
- [Data Fetching in Server Components](https://nextjs.org/docs/app/building-your-application/data-fetching/fetching)
- [Server Actions and Mutations](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)

### Related Skills
- [nextjs-15-app-router](../nextjs-15-app-router/SKILL.md) - Next.js App Router patterns
- [nextjs-15-data-fetching](../nextjs-15-data-fetching/SKILL.md) - Data fetching strategies
- [react-19-hooks-patterns](../react-19-hooks-patterns/SKILL.md) - React hooks in Client Components
