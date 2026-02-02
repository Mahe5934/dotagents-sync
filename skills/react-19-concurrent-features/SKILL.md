---
name: react-19-concurrent-features
description: Implement React 19 concurrent rendering with useTransition, useDeferredValue, Suspense, and use() hook. Build responsive UIs that remain interactive during heavy computations or data fetching. Use when building search filters, tab navigation, dashboards, or any UI requiring non-blocking updates.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 19+, Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, concurrent, suspense, transitions, use, performance]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# React 19 Concurrent Features

## When to use this skill

Use this skill when implementing React 19's concurrent rendering for responsive, non-blocking UIs.

**Primary Use Cases:**
- Building UIs that stay responsive during expensive state updates
- Implementing smooth transitions between UI states
- Fetching data with Suspense and the use() hook
- Prioritizing urgent updates over less important ones

**Trigger Keywords:**
useTransition, useDeferredValue, Suspense, concurrent rendering, startTransition, use hook, React 19, non-blocking updates

**Applicable Situations:**
- **Search Inputs**: Keep typing responsive while filtering large lists
- **Tab Navigation**: Smooth transitions between content-heavy tabs
- **Data Dashboards**: Update charts without blocking interactions
- **Infinite Scroll**: Load content without freezing the UI

**Related Skills:**
- `react-19-server-components` - Server-side rendering
- `react-19-hooks-patterns` - Modern hooks patterns
- `tanstack-query-server-state` - Server state management

**When NOT to use:**
- Simple CRUD applications with minimal state
- When using React versions prior to 19
- For synchronous operations that complete instantly

---

## Prerequisites

### Required Packages

```bash
npm install react@^19.0.0 react-dom@^19.0.0
npm install --save-dev @types/react@^19.0.0 @types/react-dom@^19.0.0
```

### Environment Requirements
- Node.js 18+ (LTS recommended)
- Modern browser: Chrome 90+, Firefox 90+, Safari 15+

### Prior Knowledge
- React hooks (useState, useEffect, useMemo)
- Understanding of rendering performance
- Familiarity with Promises and async/await

---

## Instructions

### Step 1: Implement useTransition for Non-Blocking Updates

```tsx
import { useState, useTransition, useMemo } from 'react';

interface Product {
  id: number;
  name: string;
  category: string;
}

export function SearchFilter({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return products;
    return products.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, products]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Wrap state update in startTransition for non-urgent update
    startTransition(() => {
      setQuery(e.target.value);
    });
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Search..."
        onChange={handleSearch}
      />
      {isPending && <span>Filtering...</span>}
      <ul style={{ opacity: isPending ? 0.7 : 1 }}>
        {filteredProducts.map(p => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

**Why**: `useTransition` keeps input responsive while marking filtering as non-urgent.

### Step 2: Use useDeferredValue for Derived State

```tsx
import { useState, useDeferredValue, useMemo } from 'react';

export function ExpensiveList({ items }: { items: string[] }) {
  const [searchText, setSearchText] = useState('');
  
  // Deferred value "lags behind" the actual value
  const deferredSearch = useDeferredValue(searchText);
  const isStale = searchText !== deferredSearch;
  
  const filteredItems = useMemo(() => {
    if (!deferredSearch) return items;
    return items.filter(item =>
      item.toLowerCase().includes(deferredSearch.toLowerCase())
    );
  }, [deferredSearch, items]);

  return (
    <div>
      <input
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="Search..."
      />
      <div style={{ opacity: isStale ? 0.6 : 1 }}>
        {filteredItems.map((item, i) => (
          <div key={i}>{item}</div>
        ))}
      </div>
    </div>
  );
}
```

**Why**: `useDeferredValue` lets React interrupt deferred renders to handle user input.

### Step 3: Implement Suspense with use() Hook

```tsx
import { Suspense, use } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
}

// Cache for promises
const userCache = new Map<number, Promise<User>>();

function getUserPromise(userId: number): Promise<User> {
  if (!userCache.has(userId)) {
    userCache.set(userId, fetch(`/api/users/${userId}`).then(r => r.json()));
  }
  return userCache.get(userId)!;
}

function UserProfile({ userId }: { userId: number }) {
  // use() suspends until promise resolves
  const user = use(getUserPromise(userId));
  
  return (
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
}

function ProfileSkeleton() {
  return <div className="skeleton">Loading profile...</div>;
}

export function UserCard({ userId }: { userId: number }) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <UserProfile userId={userId} />
    </Suspense>
  );
}
```

**Why**: `use()` enables declarative data fetching with automatic loading states.

### Step 4: Nested Suspense Boundaries

```tsx
import { Suspense, use } from 'react';

const statsPromise = fetch('/api/stats').then(r => r.json());
const activityPromise = fetch('/api/activity').then(r => r.json());

function Stats() {
  const stats = use(statsPromise);
  return <div>Revenue: ${stats.revenue}</div>;
}

function Activity() {
  const activities = use(activityPromise);
  return <ul>{activities.map((a: any) => <li key={a.id}>{a.action}</li>)}</ul>;
}

export function Dashboard() {
  return (
    <div className="dashboard">
      <Suspense fallback={<div>Loading stats...</div>}>
        <Stats />
      </Suspense>
      
      <Suspense fallback={<div>Loading activity...</div>}>
        <Activity />
      </Suspense>
    </div>
  );
}
```

**Why**: Each section loads independently, improving perceived performance.

---

## Examples

### Example 1: Autocomplete with Concurrent Features

```tsx
import { useState, useDeferredValue, Suspense, use, memo } from 'react';

const cache = new Map<string, Promise<string[]>>();

function getSuggestions(query: string): Promise<string[]> {
  if (!cache.has(query)) {
    cache.set(query, fetch(`/api/search?q=${query}`).then(r => r.json()));
  }
  return cache.get(query)!;
}

const Suggestions = memo(function Suggestions({ query }: { query: string }) {
  const items = use(getSuggestions(query));
  return (
    <ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
  );
});

export function Autocomplete() {
  const [input, setInput] = useState('');
  const deferredInput = useDeferredValue(input);
  const isStale = input !== deferredInput;
  
  return (
    <div>
      <input value={input} onChange={(e) => setInput(e.target.value)} />
      {input && (
        <div style={{ opacity: isStale ? 0.5 : 1 }}>
          <Suspense fallback={<div>Loading...</div>}>
            <Suggestions query={deferredInput} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
```

### Example 2: Tab Navigation with Transitions

```tsx
import { useState, useTransition, Suspense, lazy } from 'react';

const TabContent = lazy(() => import('./TabContent'));

export function Tabs() {
  const [tab, setTab] = useState('home');
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (newTab: string) => {
    startTransition(() => setTab(newTab));
  };

  return (
    <div>
      <nav>
        {['home', 'profile', 'settings'].map(t => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            disabled={isPending}
            className={tab === t ? 'active' : ''}
          >
            {t}
          </button>
        ))}
      </nav>
      <div style={{ opacity: isPending ? 0.7 : 1 }}>
        <Suspense fallback={<div>Loading tab...</div>}>
          <TabContent tab={tab} />
        </Suspense>
      </div>
    </div>
  );
}
```

---

## Edge Cases

### Case 1: Promise Rejection in Suspense

**Scenario**: API call fails during Suspense.

**Handling:**
```tsx
import { Component, ReactNode } from 'react';

class ErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { error: Error | null }
> {
  state = { error: null };
  
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  
  render() {
    if (this.state.error) return this.props.fallback;
    return this.props.children;
  }
}

// Usage
<ErrorBoundary fallback={<div>Error loading data</div>}>
  <Suspense fallback={<div>Loading...</div>}>
    <DataComponent />
  </Suspense>
</ErrorBoundary>
```

### Case 2: Stale Promise Cache

**Scenario**: Cached promise returns outdated data.

**Handling:**
```tsx
const cache = new Map<string, { promise: Promise<unknown>; time: number }>();
const TTL = 60000;

function getWithTTL<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.time < TTL) {
    return cached.promise as Promise<T>;
  }
  const promise = fetcher();
  cache.set(key, { promise, time: Date.now() });
  return promise;
}
```

---

## Troubleshooting

### Issue 1: Suspense Boundary Not Catching Promise

**Symptom**: "A component suspended while responding to synchronous input"

**Cause**: Promise created inside render without caching

**Solution:**
```tsx
// WRONG
function Bad() {
  const data = use(fetchData()); // New promise each render!
  return <div>{data}</div>;
}

// CORRECT
const dataPromise = fetchData();
function Good() {
  const data = use(dataPromise);
  return <div>{data}</div>;
}
```

### Issue 2: Transition Never Completes

**Symptom**: `isPending` stays true forever

**Cause**: Error thrown during state update

**Solution:** Wrap in try-catch and check for errors in the transition callback.

### Issue 3: Excessive Re-renders with useDeferredValue

**Symptom**: Component renders twice per value change

**Solution:** Memoize computations using useMemo:
```tsx
const filtered = useMemo(() => 
  items.filter(i => i.includes(deferredValue)),
  [items, deferredValue]
);
```

---

## Best Practices

### 1. Cache Promises Outside Components

**Why**: Prevents infinite suspension loops.

```tsx
// Module-level cache
const cache = new Map<string, Promise<unknown>>();

function getCached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, fetcher());
  return cache.get(key) as Promise<T>;
}
```

### 2. Use Suspense for Data, Transitions for UI

```tsx
// Suspense for async data
<Suspense fallback={<Skeleton />}>
  <DataComponent />
</Suspense>

// Transitions for UI state changes
startTransition(() => setActiveTab(newTab));
```

### 3. Provide Meaningful Loading States

```tsx
function ArticleSkeleton() {
  return (
    <div aria-busy="true">
      <div className="skeleton-title" />
      <div className="skeleton-line" />
      <div className="skeleton-line" />
    </div>
  );
}
```

---

## Success Criteria

- [ ] useTransition keeps input responsive during updates
- [ ] useDeferredValue defers non-urgent derived state
- [ ] use() hook suspends until promise resolves
- [ ] Suspense boundaries show fallback during loading
- [ ] Error boundaries catch rejected promises
- [ ] All promises cached outside components
- [ ] TypeScript types correct for all hooks

---

## References

### Official Documentation
- [React 19 Release Notes](https://react.dev/blog/2024/12/05/react-19)
- [useTransition](https://react.dev/reference/react/useTransition)
- [useDeferredValue](https://react.dev/reference/react/useDeferredValue)
- [Suspense](https://react.dev/reference/react/Suspense)
- [use Hook](https://react.dev/reference/react/use)

### Related Skills
- [react-19-server-components](../react-19-server-components/SKILL.md)
- [react-19-hooks-patterns](../react-19-hooks-patterns/SKILL.md)
