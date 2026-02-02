---
name: frontend-performance-optimization
description: Optimize React and Next.js frontend performance with code splitting, lazy loading, memoization, and bundle analysis. Use when improving page load times, reducing JavaScript bundle size, or fixing performance issues.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+ and Next.js 13+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [performance, optimization, code-splitting, lazy-loading, bundle-size, react, nextjs]
allowed-tools: Bash(npm:*) Read Write
---

# Frontend Performance Optimization

## When to use this skill

Use this skill when optimizing React or Next.js application performance to improve load times, reduce bundle sizes, and enhance user experience.

**Primary Use Cases:**
- Reducing JavaScript bundle size
- Improving Time to First Byte (TTFB)
- Implementing code splitting and lazy loading
- Optimizing component rendering
- Analyzing and reducing dependencies

**Trigger Keywords:**
Performance optimization, bundle size, code splitting, lazy loading, memoization, React.memo, useMemo, dynamic import, lighthouse score

**Related Skills:**
- `core-web-vitals-optimization` - Specific CWV metrics
- `react-19-server-components` - Server-side optimization
- `nextjs-15-app-router` - Next.js optimizations

---

## Instructions

### Step 1: Code Splitting with Dynamic Imports

```tsx
// Next.js dynamic imports
import dynamic from 'next/dynamic';

// Heavy component loaded only when needed
const HeavyEditor = dynamic(() => import('@/components/HeavyEditor'), {
  loading: () => <div className="h-64 animate-pulse bg-gray-200" />,
  ssr: false, // Disable SSR if component uses browser APIs
});

// React.lazy for standard React apps
import { lazy, Suspense } from 'react';

const LazyComponent = lazy(() => import('./HeavyComponent'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <LazyComponent />
    </Suspense>
  );
}
```

### Step 2: Memoization Strategies

```tsx
import { memo, useMemo, useCallback } from 'react';

// Memoize expensive computations
function ProductList({ products, filter }: Props) {
  const filteredProducts = useMemo(() => {
    return products.filter((p) => p.category === filter);
  }, [products, filter]);

  // Memoize callbacks to prevent child re-renders
  const handleSelect = useCallback((id: string) => {
    console.log('Selected:', id);
  }, []);

  return (
    <ul>
      {filteredProducts.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={handleSelect}
        />
      ))}
    </ul>
  );
}

// Memoize components that receive stable props
const ProductCard = memo(function ProductCard({
  product,
  onSelect,
}: CardProps) {
  return (
    <div onClick={() => onSelect(product.id)}>
      {product.name}
    </div>
  );
});
```

### Step 3: Image Optimization

```tsx
// Next.js Image component
import Image from 'next/image';

function ProductImage({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={400}
      height={300}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,..."
      sizes="(max-width: 768px) 100vw, 400px"
      priority={false} // Set true for above-fold images
    />
  );
}

// Lazy load images with native loading
<img
  src="/image.jpg"
  alt="Description"
  loading="lazy"
  decoding="async"
/>
```

### Step 4: Bundle Analysis

```bash
# Install bundle analyzer
npm install -D @next/bundle-analyzer

# Update next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // your config
});

# Run analysis
ANALYZE=true npm run build
```

### Step 5: Reduce Dependencies

```tsx
// Import only what you need
// BAD - imports entire library
import _ from 'lodash';

// GOOD - tree-shakeable import
import debounce from 'lodash/debounce';

// BETTER - use native or lightweight alternative
function debounce(fn: Function, ms: number) {
  let timeoutId: ReturnType<typeof setTimeout>;
  return function (...args: any[]) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), ms);
  };
}
```

---

## Examples

### Example: Virtualized List for Large Data

```tsx
// Install: npm install @tanstack/react-virtual
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';

function VirtualList({ items }: { items: Item[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
    overscan: 5,
  });

  return (
    <div ref={parentRef} className="h-[400px] overflow-auto">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => (
          <div
            key={virtualRow.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            {items[virtualRow.index].name}
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Best Practices

### 1. Measure Before Optimizing

Always profile before optimizing:
- Use React DevTools Profiler
- Run Lighthouse audits
- Analyze bundle with webpack-bundle-analyzer

### 2. Lazy Load Below-the-Fold Content

Only load what is immediately visible:
```tsx
const Comments = dynamic(() => import('./Comments'), {
  loading: () => <CommentsSkeleton />,
});
```

### 3. Avoid Over-Memoization

Do not memoize everything - it has overhead:
```tsx
// UNNECESSARY - simple value
const value = useMemo(() => a + b, [a, b]);

// NECESSARY - expensive computation
const sorted = useMemo(() => items.sort(...), [items]);
```

---

## Success Criteria

- [ ] Largest Contentful Paint < 2.5s
- [ ] First Input Delay < 100ms
- [ ] Main bundle < 100KB gzipped
- [ ] No unused code in production bundle

---

## References

- [Next.js Performance](https://nextjs.org/docs/app/building-your-application/optimizing)
- [React Profiler](https://react.dev/reference/react/Profiler)
- [Web.dev Performance](https://web.dev/performance/)
