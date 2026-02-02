---
name: react-rendering-perf
description: Optimize React rendering performance by preventing unnecessary re-renders. Covers React.memo, useMemo, useCallback, component splitting, state colocation, and profiling tools. Use when experiencing slow UI, jank, or unnecessary component updates.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 18/19.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, performance, optimization, memo, useMemo, useCallback, rendering, profiler]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# React Rendering Performance

## When to use this skill

**Primary Use Case**: Optimizing React application performance by reducing unnecessary re-renders and improving render efficiency.

**Trigger Keywords**: slow rendering, re-render, React.memo, useMemo, useCallback, performance optimization, jank, lag, profiler, virtual list, expensive computation, memoization

**Applicable Situations**:
- Components re-render when their props haven't changed
- Expensive computations run on every render
- Lists render slowly with many items
- User interactions feel sluggish
- React DevTools Profiler shows unnecessary renders
- Bundle size affecting initial load time

**Related Skills**: react-19-concurrent-features, frontend-performance-optimization, core-web-vitals-optimization

**When NOT to use**: Don't prematurely optimize. Measure first with React DevTools Profiler. Simple components rarely need memoization.

## Prerequisites

### Required Tools
- Node.js (18.0.0 or higher)
- React DevTools browser extension
- Chrome DevTools Performance tab

### Required Packages
```bash
npm install react@^18.0.0 react-dom@^18.0.0
# Optional for advanced profiling
npm install --save-dev @welldone-software/why-did-you-render
```

### Prior Knowledge
- React component lifecycle
- Understanding of JavaScript reference equality
- Basic profiling concepts

## Instructions

### Step 1: Measure Before Optimizing

Always profile first to identify actual bottlenecks.

```tsx
import { Profiler, ProfilerOnRenderCallback } from 'react';

const onRenderCallback: ProfilerOnRenderCallback = (
  id,
  phase,
  actualDuration,
  baseDuration,
  startTime,
  commitTime
) => {
  console.log({
    id,
    phase,
    actualDuration: `${actualDuration.toFixed(2)}ms`,
    baseDuration: `${baseDuration.toFixed(2)}ms`
  });
};

function App() {
  return (
    <Profiler id="App" onRender={onRenderCallback}>
      <ExpensiveComponent />
    </Profiler>
  );
}
```

**Expected Output:**
```
{
  id: "App",
  phase: "mount",
  actualDuration: "15.32ms",
  baseDuration: "45.21ms"
}
```

### Step 2: Use React.memo for Pure Components

Prevent re-renders when props haven't changed.

```tsx
import { memo, useState } from 'react';

// Without memo: re-renders every time parent renders
function ExpensiveChild({ data }: { data: string }) {
  console.log('ExpensiveChild rendered');
  return <div>{expensiveComputation(data)}</div>;
}

// With memo: only re-renders when data changes
const MemoizedChild = memo(function MemoizedChild({ data }: { data: string }) {
  console.log('MemoizedChild rendered');
  return <div>{expensiveComputation(data)}</div>;
});

// Custom comparison for complex props
const DeepMemoizedChild = memo(
  function DeepMemoizedChild({ config }: { config: Config }) {
    return <div>{config.value}</div>;
  },
  (prevProps, nextProps) => {
    // Return true if props are equal (should NOT re-render)
    return prevProps.config.id === nextProps.config.id &&
           prevProps.config.value === nextProps.config.value;
  }
);

function Parent() {
  const [count, setCount] = useState(0);
  const data = "static-data";

  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count}
      </button>
      {/* Re-renders every click */}
      <ExpensiveChild data={data} />
      {/* Only renders once */}
      <MemoizedChild data={data} />
    </div>
  );
}
```

### Step 3: Stabilize References with useCallback and useMemo

Functions and objects are recreated each render, breaking memo.

```tsx
import { memo, useState, useCallback, useMemo } from 'react';

interface ButtonProps {
  onClick: () => void;
  label: string;
}

const Button = memo(function Button({ onClick, label }: ButtonProps) {
  console.log(`Button "${label}" rendered`);
  return <button onClick={onClick}>{label}</button>;
});

function Form() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // BAD: Creates new function every render
  const handleNameSubmit = () => {
    console.log('Submit name:', name);
  };

  // GOOD: Stable reference, only changes when name changes
  const handleNameSubmitMemo = useCallback(() => {
    console.log('Submit name:', name);
  }, [name]);

  // GOOD for email (doesn't depend on name)
  const handleEmailSubmit = useCallback(() => {
    console.log('Submit email:', email);
  }, [email]);

  // useMemo for expensive computations
  const processedData = useMemo(() => {
    return heavyDataProcessing(name, email);
  }, [name, email]);

  // useMemo for stable object references
  const config = useMemo(() => ({
    theme: 'dark',
    locale: 'en'
  }), []);

  return (
    <div>
      <input value={name} onChange={e => setName(e.target.value)} />
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <Button onClick={handleNameSubmitMemo} label="Submit Name" />
      <Button onClick={handleEmailSubmit} label="Submit Email" />
    </div>
  );
}
```

### Step 4: Colocate State to Reduce Render Scope

Move state closer to where it's used to minimize re-render impact.

```tsx
// BAD: All children re-render when input changes
function App() {
  const [search, setSearch] = useState('');
  
  return (
    <div>
      <input value={search} onChange={e => setSearch(e.target.value)} />
      <ExpensiveHeader />
      <ExpensiveSidebar />
      <SearchResults query={search} />
      <ExpensiveFooter />
    </div>
  );
}

// GOOD: Only SearchInput and SearchResults re-render
function App() {
  return (
    <div>
      <SearchSection />
      <ExpensiveHeader />
      <ExpensiveSidebar />
      <ExpensiveFooter />
    </div>
  );
}

function SearchSection() {
  const [search, setSearch] = useState('');
  
  return (
    <div>
      <input value={search} onChange={e => setSearch(e.target.value)} />
      <SearchResults query={search} />
    </div>
  );
}
```

## Examples

### Example 1: Virtualized List for Large Data

**Scenario**: Rendering thousands of items efficiently.

```tsx
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef, memo } from 'react';

interface Item {
  id: string;
  name: string;
  description: string;
}

const ListItem = memo(function ListItem({ item }: { item: Item }) {
  return (
    <div className="list-item">
      <h3>{item.name}</h3>
      <p>{item.description}</p>
    </div>
  );
});

function VirtualizedList({ items }: { items: Item[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 5
  });

  return (
    <div ref={parentRef} style={{ height: 600, overflow: 'auto' }}>
      <div
        style={{
          height: virtualizer.getTotalSize(),
          width: '100%',
          position: 'relative'
        }}
      >
        {virtualizer.getVirtualItems().map(virtualItem => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: virtualItem.size,
              transform: `translateY(${virtualItem.start}px)`
            }}
          >
            <ListItem item={items[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Why this works**: Only visible items (plus overscan) are rendered, reducing DOM nodes from thousands to ~20.

### Example 2: Debounced Search with Transition

**Scenario**: Search input that doesn't block UI during expensive filtering.

```tsx
import { useState, useMemo, useDeferredValue, useTransition } from 'react';

interface Product {
  id: string;
  name: string;
  category: string;
}

function ProductSearch({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query);

  // Expensive filtering runs on deferred value
  const filteredProducts = useMemo(() => {
    return products.filter(product =>
      product.name.toLowerCase().includes(deferredQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(deferredQuery.toLowerCase())
    );
  }, [products, deferredQuery]);

  return (
    <div>
      <input
        value={query}
        onChange={e => {
          // High priority: update input immediately
          setQuery(e.target.value);
        }}
        placeholder="Search products..."
      />
      
      {/* Show stale indicator when filtering */}
      {query !== deferredQuery && (
        <span className="loading-indicator">Searching...</span>
      )}
      
      <ProductList products={filteredProducts} />
    </div>
  );
}

const ProductList = memo(function ProductList({ 
  products 
}: { 
  products: Product[] 
}) {
  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
});
```

**Production Considerations**:
- useDeferredValue keeps UI responsive during expensive calculations
- memo on ProductList prevents re-render until filtered results change

## Edge Cases

### Case 1: Prop Drilling Breaking Memoization

**Scenario**: Passing callbacks through multiple component layers.

**Symptoms**:
- Deeply nested memoized components still re-render
- useCallback doesn't seem to help

**Handling Strategy**:
```tsx
import { createContext, useContext, useCallback, memo, ReactNode } from 'react';

// Create stable context for actions
interface ActionsContextType {
  onItemClick: (id: string) => void;
  onItemDelete: (id: string) => void;
}

const ActionsContext = createContext<ActionsContextType | null>(null);

function ActionsProvider({ children }: { children: ReactNode }) {
  const handleClick = useCallback((id: string) => {
    console.log('Clicked:', id);
  }, []);

  const handleDelete = useCallback((id: string) => {
    console.log('Deleted:', id);
  }, []);

  const actions = useMemo(() => ({
    onItemClick: handleClick,
    onItemDelete: handleDelete
  }), [handleClick, handleDelete]);

  return (
    <ActionsContext.Provider value={actions}>
      {children}
    </ActionsContext.Provider>
  );
}

// Deep child accesses stable callbacks from context
const DeepChild = memo(function DeepChild({ id }: { id: string }) {
  const actions = useContext(ActionsContext);
  return (
    <button onClick={() => actions?.onItemClick(id)}>
      Click {id}
    </button>
  );
});
```

### Case 2: Children Prop Breaking Memo

**Scenario**: Component with children prop doesn't benefit from memo.

**Root Cause**: children is a new React element each render.

**Resolution**:
```tsx
// BAD: Container re-renders because children is always new
const Container = memo(function Container({ children }: { children: ReactNode }) {
  console.log('Container rendered');
  return <div className="container">{children}</div>;
});

function Parent() {
  const [count, setCount] = useState(0);
  return (
    <Container>
      {/* This JSX creates new element each render */}
      <ExpensiveChild />
    </Container>
  );
}

// GOOD: Move children creation outside or use slots pattern
function Parent() {
  const [count, setCount] = useState(0);
  const content = useMemo(() => <ExpensiveChild />, []);
  
  return <Container>{content}</Container>;
}
```

## Troubleshooting

### Issue 1: Memo Not Working

**Symptom**: Component wrapped in memo still re-renders.

**Possible Causes**:
1. Props contain new object/array/function references
2. Context value changing
3. Parent component providing unstable props

**Solution**:
```tsx
// Use why-did-you-render to diagnose
import whyDidYouRender from '@welldone-software/why-did-you-render';

if (process.env.NODE_ENV === 'development') {
  whyDidYouRender(React, {
    trackAllPureComponents: true
  });
}

// Add to component
MyComponent.whyDidYouRender = true;
```

### Issue 2: useMemo Dependencies Too Broad

**Symptom**: useMemo recalculates more often than expected.

**Cause**: Including unnecessary dependencies that change frequently.

**Solution**:
```tsx
// BAD: user object may change reference even if id doesn't
const userData = useMemo(() => fetchData(user), [user]);

// GOOD: Only depend on what's actually used
const userData = useMemo(() => fetchData(user.id), [user.id]);
```

### Issue 3: Slow Initial Render

**Symptom**: First render is slow even with optimizations.

**Solution**: Use lazy loading and code splitting.
```tsx
import { lazy, Suspense } from 'react';

const HeavyChart = lazy(() => import('./HeavyChart'));

function Dashboard() {
  return (
    <Suspense fallback={<div>Loading chart...</div>}>
      <HeavyChart />
    </Suspense>
  );
}
```

## Best Practices

### 1. Measure, Don't Guess

**Why**: Premature optimization adds complexity without benefit.

**How**:
```tsx
// Use React DevTools Profiler
// 1. Open React DevTools
// 2. Go to Profiler tab
// 3. Click Record and interact with app
// 4. Analyze flame graph for slow components
```

### 2. Prefer Composition Over Memoization

**Why**: Better component structure often eliminates need for memo.

**How**:
```tsx
// Instead of memoizing everything, restructure
// BAD
const MemoHeader = memo(Header);
const MemoSidebar = memo(Sidebar);

function App() {
  const [data, setData] = useState(null);
  return (
    <>
      <MemoHeader />
      <MemoSidebar />
      <Content data={data} />
    </>
  );
}

// GOOD: Move state down
function App() {
  return (
    <>
      <Header />
      <Sidebar />
      <ContentWithData /> {/* State lives here */}
    </>
  );
}
```

### 3. Use Stable Keys for Lists

**Why**: Unstable keys cause entire list re-mounts.

**How**:
```tsx
// BAD: Index as key causes issues on reorder
{items.map((item, index) => (
  <Item key={index} data={item} />
))}

// GOOD: Stable unique identifier
{items.map(item => (
  <Item key={item.id} data={item} />
))}
```

## Success Criteria

**Functional Requirements:**
- [ ] Components only re-render when their data changes
- [ ] Expensive computations are memoized appropriately
- [ ] Lists remain responsive with 1000+ items
- [ ] User interactions feel smooth (<100ms response)

**Non-Functional Requirements:**
- [ ] Lighthouse Performance score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s

**Code Quality:**
- [ ] No unnecessary memo/useMemo/useCallback
- [ ] Dependencies arrays are accurate
- [ ] Complex logic extracted to custom hooks

**Validation Commands:**
```bash
# Profile with React DevTools (manual)
# Run Lighthouse audit
npx lighthouse http://localhost:3000 --only-categories=performance

# Check bundle size
npx source-map-explorer 'build/static/js/*.js'
```

## References

### Official Documentation
- [React Performance Optimization](https://react.dev/reference/react/memo)
- [useMemo Reference](https://react.dev/reference/react/useMemo)
- [useCallback Reference](https://react.dev/reference/react/useCallback)

### Additional Reading
- [Before You memo()](https://overreacted.io/before-you-memo/)
- [React DevTools Profiler](https://react.dev/learn/react-developer-tools)

### Related Skills
- [react-useeffect-master](../react-useeffect-master/SKILL.md)
- [frontend-performance-optimization](../frontend-performance-optimization/SKILL.md)
- [core-web-vitals-optimization](../core-web-vitals-optimization/SKILL.md)
