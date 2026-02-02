---
name: react-19-compiler
description: Optimize React applications for the React 19 compiler (React Forget). Covers automatic memoization, compiler requirements, migration strategies, and performance implications. Use when upgrading to React 19 or optimizing render performance with the new compiler.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 19.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, react-19, compiler, optimization, memoization, performance, forget]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# React 19 Compiler Optimization

## When to use this skill

**Primary Use Case**: Leveraging the React 19 compiler (React Forget) for automatic memoization and performance optimization without manual useMemo/useCallback.

**Trigger Keywords**: React compiler, React Forget, automatic memoization, React 19 optimization, compiler mode, useMemo removal, useCallback removal, compiler compatible

**Applicable Situations**:
- Migrating existing React apps to React 19
- Building new React 19 applications
- Removing manual memoization after compiler adoption
- Understanding what code patterns the compiler can optimize
- Debugging compiler-related issues

**Related Skills**: react-rendering-perf, react-19-hooks-patterns, react-19-concurrent-features

**When NOT to use**: For React 18 or earlier (compiler not available). For non-React frameworks. When specifically needing manual control over memoization.

## Prerequisites

### Required Tools
- Node.js (18.0.0 or higher)
- React 19 or later

### Required Packages
```bash
# Install React 19
npm install react@^19.0.0 react-dom@^19.0.0

# Install compiler plugin (for build tools)
npm install -D babel-plugin-react-compiler
# Or for Next.js
npm install -D eslint-plugin-react-compiler
```

### Environment Requirements
- Modern bundler (Vite, Next.js 15+, or Webpack with Babel)
- ESLint with React Compiler plugin for lint rules

### Prior Knowledge
- React hooks basics
- Understanding of React reconciliation
- Manual memoization patterns (useMemo, useCallback, memo)

## Instructions

### Step 1: Enable the React Compiler

Configure your build tool to use the React compiler.

```tsx
// For Next.js 15+ (next.config.ts)
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    reactCompiler: true
  }
};

export default nextConfig;

// For Vite (vite.config.ts)
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler']
      }
    })
  ]
});

// For Babel (.babelrc or babel.config.js)
{
  "plugins": [
    ["babel-plugin-react-compiler", {
      "sources": (filename) => {
        return filename.includes('src');
      }
    }]
  ]
}
```

**Expected Output:**
After enabling, the compiler transforms your components automatically. No visible output, but memoization is added during build.

### Step 2: Understand What the Compiler Optimizes

The compiler automatically memoizes values and callbacks.

```tsx
// BEFORE: Manual memoization required
function ProductList({ products, onSelect }: Props) {
  // Manual memoization needed to prevent re-renders
  const sortedProducts = useMemo(() => 
    [...products].sort((a, b) => a.price - b.price),
    [products]
  );

  const handleSelect = useCallback((id: string) => {
    onSelect(id);
  }, [onSelect]);

  return (
    <ul>
      {sortedProducts.map(product => (
        <ProductItem 
          key={product.id}
          product={product}
          onSelect={handleSelect}
        />
      ))}
    </ul>
  );
}

// AFTER: Compiler handles memoization automatically
function ProductList({ products, onSelect }: Props) {
  // No manual memoization needed - compiler adds it
  const sortedProducts = [...products].sort((a, b) => a.price - b.price);

  const handleSelect = (id: string) => {
    onSelect(id);
  };

  return (
    <ul>
      {sortedProducts.map(product => (
        <ProductItem 
          key={product.id}
          product={product}
          onSelect={handleSelect}
        />
      ))}
    </ul>
  );
}
```

**Why this works**: The compiler analyzes data flow and automatically inserts memoization where beneficial.

### Step 3: Write Compiler-Compatible Code

Follow patterns that the compiler can optimize effectively.

```tsx
// GOOD: Pure computations that compiler can memoize
function Dashboard({ data }: { data: DashboardData }) {
  // Compiler memoizes this computation
  const summary = {
    total: data.items.reduce((sum, item) => sum + item.value, 0),
    average: data.items.length > 0 
      ? data.items.reduce((sum, item) => sum + item.value, 0) / data.items.length 
      : 0,
    count: data.items.length
  };

  // Compiler memoizes this filter
  const activeItems = data.items.filter(item => item.active);

  return (
    <div>
      <SummaryCard summary={summary} />
      <ItemList items={activeItems} />
    </div>
  );
}

// GOOD: Event handlers are automatically stable
function SearchInput({ onSearch }: { onSearch: (query: string) => void }) {
  const [query, setQuery] = useState('');

  // Compiler ensures this is stable across renders
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    onSearch(newQuery);
  };

  return <input value={query} onChange={handleChange} />;
}
```

### Step 4: Avoid Anti-Patterns That Break Optimization

Some patterns prevent the compiler from optimizing.

```tsx
// BAD: Mutating during render breaks optimization
function BadComponent({ items }: { items: Item[] }) {
  // Mutation! Compiler cannot optimize this
  items.sort((a, b) => a.id - b.id);
  
  return <List items={items} />;
}

// GOOD: Create new array instead
function GoodComponent({ items }: { items: Item[] }) {
  // Immutable operation - compiler can optimize
  const sortedItems = [...items].sort((a, b) => a.id - b.id);
  
  return <List items={sortedItems} />;
}

// BAD: External mutation in render
let globalCounter = 0;

function BadCounter() {
  globalCounter++; // Side effect during render!
  return <span>{globalCounter}</span>;
}

// GOOD: Keep render pure
function GoodCounter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(c => c + 1)}>
      {count}
    </button>
  );
}

// BAD: Dynamic prop spreading with unknown shape
function BadWrapper(props: any) {
  return <Component {...props} extra={computed} />;
}

// GOOD: Explicit props
function GoodWrapper({ title, onClick }: WrapperProps) {
  return <Component title={title} onClick={onClick} />;
}
```

## Examples

### Example 1: Migrating from Manual Memoization

**Scenario**: Removing useMemo/useCallback after enabling compiler.

```tsx
// BEFORE: Heavy manual memoization
import { useMemo, useCallback, memo } from 'react';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
}

const ProductCard = memo(function ProductCard({ 
  product, 
  onAddToCart 
}: { 
  product: Product;
  onAddToCart: (id: string) => void;
}) {
  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={() => onAddToCart(product.id)}>Add to Cart</button>
    </div>
  );
});

function ProductGrid({ products, category }: { 
  products: Product[];
  category: string;
}) {
  const filteredProducts = useMemo(() =>
    products.filter(p => p.category === category),
    [products, category]
  );

  const sortedProducts = useMemo(() =>
    [...filteredProducts].sort((a, b) => a.price - b.price),
    [filteredProducts]
  );

  const handleAddToCart = useCallback((id: string) => {
    cartService.add(id);
  }, []);

  return (
    <div className="product-grid">
      {sortedProducts.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={handleAddToCart}
        />
      ))}
    </div>
  );
}

// AFTER: Simplified with React 19 compiler
// Note: memo() can often be removed too

function ProductCard({ 
  product, 
  onAddToCart 
}: { 
  product: Product;
  onAddToCart: (id: string) => void;
}) {
  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={() => onAddToCart(product.id)}>Add to Cart</button>
    </div>
  );
}

function ProductGrid({ products, category }: { 
  products: Product[];
  category: string;
}) {
  // No useMemo needed - compiler handles it
  const filteredProducts = products.filter(p => p.category === category);
  const sortedProducts = [...filteredProducts].sort((a, b) => a.price - b.price);

  // No useCallback needed - compiler ensures stability
  const handleAddToCart = (id: string) => {
    cartService.add(id);
  };

  return (
    <div className="product-grid">
      {sortedProducts.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={handleAddToCart}
        />
      ))}
    </div>
  );
}
```

**Why this works**: The compiler analyzes the dependency graph and inserts memoization only where needed, often more efficiently than manual patterns.

### Example 2: Compiler ESLint Rules

**Scenario**: Using ESLint to catch compiler-incompatible patterns.

```tsx
// eslint.config.js
import reactCompiler from 'eslint-plugin-react-compiler';

export default [
  {
    plugins: {
      'react-compiler': reactCompiler
    },
    rules: {
      'react-compiler/react-compiler': 'error'
    }
  }
];

// Examples of what the lint rule catches:

// ERROR: Mutating props
function BadComponent({ items }: { items: number[] }) {
  items.push(1); // ESLint error: Mutating component props
  return <List items={items} />;
}

// ERROR: Mutating state directly
function BadCounter() {
  const [state, setState] = useState({ count: 0 });
  
  const increment = () => {
    state.count++; // ESLint error: Mutating state
    setState(state);
  };
}

// ERROR: Calling hooks conditionally
function BadHookUsage({ condition }: { condition: boolean }) {
  if (condition) {
    useState(0); // ESLint error: Hook called conditionally
  }
}
```

**Production Considerations**:
- Run ESLint in CI to catch issues before production
- Fix all compiler warnings before deployment
- Test thoroughly after migration

## Edge Cases

### Case 1: Components That Opt Out of Compiler

**Scenario**: Some components need manual control.

**Symptoms**:
- Compiler optimizations cause unexpected behavior
- Need fine-grained control over memoization

**Handling Strategy**:
```tsx
// Opt out specific components using directive
function SpecialComponent({ data }: Props) {
  'use no memo'; // Opt out of compiler memoization
  
  // This component won't be optimized by compiler
  // Use when you need precise control
  return <div>{data.value}</div>;
}

// Opt out entire files via config
// babel.config.js
{
  plugins: [
    ['babel-plugin-react-compiler', {
      sources: (filename) => {
        // Skip legacy code
        return !filename.includes('legacy/');
      }
    }]
  ]
}
```

### Case 2: Third-Party Library Compatibility

**Scenario**: External libraries may not be compiler-compatible.

**Root Cause**: Libraries that mutate props or have side effects during render.

**Resolution**:
```tsx
// Wrap incompatible libraries in a boundary
function IncompatibleLibraryWrapper({ data }: Props) {
  'use no memo';
  
  // Legacy library that mutates during render
  return <LegacyComponent data={data} />;
}

// Use in your app normally
function App() {
  return (
    <div>
      <ModernComponent /> {/* Compiler optimizes this */}
      <IncompatibleLibraryWrapper data={data} /> {/* Opted out */}
    </div>
  );
}
```

## Troubleshooting

### Issue 1: Component Re-renders When It Shouldn't

**Symptom**: Performance issues despite compiler being enabled.

**Possible Causes**:
1. Code pattern prevents compiler optimization
2. Compiler not actually running

**Solution**:
```bash
# Verify compiler is running - check build output
npm run build 2>&1 | grep -i "react-compiler"

# Check component in DevTools
# Open React DevTools > Profiler > Settings > "Record why each component rendered"
```

### Issue 2: Build Errors After Enabling Compiler

**Symptom**:
```
Error: React Compiler: Cannot compile component because it uses patterns the compiler doesn't support
```

**Solution**:
```tsx
// Identify the problematic pattern from error message
// Common fixes:

// 1. Replace mutation with immutable operation
// Before:
array.push(item);
// After:
const newArray = [...array, item];

// 2. Move side effects to useEffect
// Before (side effect in render):
logRender();
return <div />;
// After:
useEffect(() => { logRender(); }, []);
return <div />;
```

### Issue 3: Slower Performance After Migration

**Symptom**: App slower after enabling compiler.

**Cause**: Compiler adds overhead for simple components that didn't need memoization.

**Solution**: Profile and opt out specific components if needed.

## Best Practices

### 1. Start with ESLint Plugin

**Why**: Catch issues before runtime.

**How**:
```bash
npm install -D eslint-plugin-react-compiler

# Add to ESLint config
# Run before enabling compiler in build
npx eslint . --rule 'react-compiler/react-compiler: error'
```

### 2. Gradual Migration

**Why**: Reduces risk of breaking changes.

**How**:
```tsx
// Step 1: Run ESLint, fix all issues
// Step 2: Enable compiler for new files only
{
  sources: (filename) => filename.includes('src/v2/')
}

// Step 3: Migrate file by file
// Step 4: Enable for entire codebase
```

### 3. Remove Unnecessary Manual Memoization

**Why**: Reduces code complexity, compiler handles it better.

**How**:
```tsx
// After confirming compiler works, simplify:
// 1. Remove useMemo for render computations
// 2. Remove useCallback for event handlers
// 3. Remove React.memo from pure components
// 4. Keep useMemo/useCallback only for non-render side effects
```

## Success Criteria

**Functional Requirements:**
- [ ] Compiler enabled in build configuration
- [ ] ESLint plugin catches incompatible patterns
- [ ] All lint errors resolved
- [ ] Application functions correctly

**Non-Functional Requirements:**
- [ ] Bundle size similar or smaller than before
- [ ] Runtime performance equal or better
- [ ] No new console warnings

**Code Quality:**
- [ ] Manual memoization removed where compiler handles it
- [ ] Incompatible components properly opted out
- [ ] Migration documented for team

**Validation Commands:**
```bash
# Lint check
npx eslint . --rule 'react-compiler/react-compiler: error'

# Build check
npm run build

# Performance check
npx lighthouse http://localhost:3000 --only-categories=performance
```

## References

### Official Documentation
- [React Compiler Documentation](https://react.dev/learn/react-compiler)
- [React 19 Release Notes](https://react.dev/blog)

### Additional Reading
- [React Compiler RFC](https://github.com/reactjs/rfcs)
- [Babel Plugin Documentation](https://www.npmjs.com/package/babel-plugin-react-compiler)

### Related Skills
- [react-rendering-perf](../react-rendering-perf/SKILL.md)
- [react-19-hooks-patterns](../react-19-hooks-patterns/SKILL.md)
- [react-19-concurrent-features](../react-19-concurrent-features/SKILL.md)
