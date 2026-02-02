---
name: core-web-vitals-optimization
description: Optimize Core Web Vitals (LCP, FID, CLS) for better search rankings and user experience. Covers measurement, diagnosis, and fixes for each metric. Use when improving Lighthouse scores or fixing performance regressions.
license: Apache-2.0
compatibility: Designed for Claude Code. Applicable to all web applications.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: web
  category: frontend
  runtime: browser
  platform: multi
  tags: [core-web-vitals, lcp, fid, cls, inp, lighthouse, performance, seo]
allowed-tools: Bash(npm:*) Read Write
---

# Core Web Vitals Optimization

## When to use this skill

Use this skill when measuring and improving Core Web Vitals scores for SEO, user experience, and performance optimization.

**Primary Use Cases:**
- Improving Lighthouse/PageSpeed scores
- Diagnosing performance regressions
- Meeting Google's page experience requirements
- Optimizing for mobile users

**Trigger Keywords:**
Core Web Vitals, LCP, FID, INP, CLS, Lighthouse score, page speed, performance metrics, Google ranking

**Related Skills:**
- `frontend-performance-optimization` - General optimization
- `nextjs-15-app-router` - Next.js optimizations

---

## Core Web Vitals Overview

### The Three Metrics

| Metric | Full Name | Good | Needs Improvement | Poor |
|--------|-----------|------|-------------------|------|
| **LCP** | Largest Contentful Paint | < 2.5s | 2.5s - 4s | > 4s |
| **INP** | Interaction to Next Paint | < 200ms | 200ms - 500ms | > 500ms |
| **CLS** | Cumulative Layout Shift | < 0.1 | 0.1 - 0.25 | > 0.25 |

---

## Instructions

### Step 1: Measure Current Performance

```tsx
// Install web-vitals
npm install web-vitals

// app/components/WebVitals.tsx
'use client';

import { useEffect } from 'react';
import { onLCP, onFID, onCLS, onINP, onTTFB } from 'web-vitals';

export function WebVitals() {
  useEffect(() => {
    onLCP(console.log);
    onFID(console.log);
    onCLS(console.log);
    onINP(console.log);
    onTTFB(console.log);
  }, []);

  return null;
}
```

```bash
# Run Lighthouse audit
npx lighthouse http://localhost:3000 --view

# Or use Chrome DevTools:
# 1. Open DevTools (F12)
# 2. Go to Lighthouse tab
# 3. Run audit
```

### Step 2: Optimize LCP (Largest Contentful Paint)

**Common LCP issues:**
- Slow server response time
- Render-blocking resources
- Slow resource load times
- Client-side rendering delays

**Solutions:**

```tsx
// 1. Preload critical resources
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <link
          rel="preload"
          href="/fonts/inter.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        <link
          rel="preload"
          href="/hero-image.jpg"
          as="image"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

// 2. Use priority for above-fold images
import Image from 'next/image';

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority // Preloads this image
/>

// 3. Reduce server response time
// Use ISR or static generation
export const revalidate = 3600; // Revalidate every hour

// 4. Inline critical CSS
// Next.js does this automatically with App Router
```

### Step 3: Optimize INP (Interaction to Next Paint)

**Common INP issues:**
- Long JavaScript tasks blocking main thread
- Heavy event handlers
- Expensive re-renders

**Solutions:**

```tsx
// 1. Break up long tasks
function processLargeArray(items: Item[]) {
  const CHUNK_SIZE = 100;

  return new Promise((resolve) => {
    let index = 0;
    const results: ProcessedItem[] = [];

    function processChunk() {
      const chunk = items.slice(index, index + CHUNK_SIZE);
      chunk.forEach((item) => {
        results.push(processItem(item));
      });

      index += CHUNK_SIZE;

      if (index < items.length) {
        // Yield to main thread
        requestIdleCallback(processChunk);
      } else {
        resolve(results);
      }
    }

    processChunk();
  });
}

// 2. Use transitions for non-urgent updates
import { useTransition } from 'react';

function SearchInput() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isPending, startTransition] = useTransition();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value); // Urgent: update input immediately

    startTransition(() => {
      // Non-urgent: can be interrupted
      setResults(filterResults(value));
    });
  };

  return (
    <>
      <input value={query} onChange={handleChange} />
      {isPending && <Spinner />}
      <ResultsList results={results} />
    </>
  );
}

// 3. Debounce expensive operations
import { useDeferredValue } from 'react';

function SearchResults({ query }: { query: string }) {
  const deferredQuery = useDeferredValue(query);
  const results = useSearch(deferredQuery);

  return <ul>{results.map(renderResult)}</ul>;
}
```

### Step 4: Optimize CLS (Cumulative Layout Shift)

**Common CLS issues:**
- Images without dimensions
- Ads, embeds, iframes without reserved space
- Dynamically injected content
- FOUT/FOIT from web fonts

**Solutions:**

```tsx
// 1. Always specify image dimensions
// BAD
<img src="/photo.jpg" alt="Photo" />

// GOOD
<img src="/photo.jpg" alt="Photo" width={800} height={600} />

// BEST (Next.js)
<Image src="/photo.jpg" alt="Photo" width={800} height={600} />

// 2. Reserve space for dynamic content
<div className="min-h-[300px]"> {/* Reserve space */}
  <Suspense fallback={<Skeleton className="h-[300px]" />}>
    <DynamicContent />
  </Suspense>
</div>

// 3. Prevent font layout shift
// next.config.js or layout.tsx
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap', // Prevents FOIT
  fallback: ['system-ui', 'sans-serif'],
});

// 4. Reserve space for ads
<div className="ad-container min-h-[250px] min-w-[300px]">
  <AdComponent />
</div>
```

---

## Examples

### Example: Complete Optimization Setup

```tsx
// app/layout.tsx
import { Inter } from 'next/font/google';
import { WebVitals } from '@/components/WebVitals';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  metadataBase: new URL('https://example.com'),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://api.example.com" />
      </head>
      <body>
        <WebVitals />
        {children}
      </body>
    </html>
  );
}
```

---

## Best Practices

### 1. Test on Real Devices

Lab data (Lighthouse) differs from field data (CrUX). Test on actual mobile devices.

### 2. Monitor Continuously

Set up RUM (Real User Monitoring):
```tsx
onCLS((metric) => {
  sendToAnalytics({ name: 'CLS', value: metric.value });
});
```

### 3. Prioritize Mobile

Mobile users have slower networks and devices. Optimize for mobile first.

---

## Success Criteria

- [ ] LCP < 2.5 seconds
- [ ] INP < 200 milliseconds
- [ ] CLS < 0.1
- [ ] Lighthouse Performance score > 90

---

## References

- [Web Vitals](https://web.dev/vitals/)
- [Optimize LCP](https://web.dev/optimize-lcp/)
- [Optimize INP](https://web.dev/optimize-inp/)
- [Optimize CLS](https://web.dev/optimize-cls/)
