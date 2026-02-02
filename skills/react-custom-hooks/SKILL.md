---
name: react-custom-hooks
description: Create reusable custom hooks for logic extraction and standardization in React. Covers hook composition, naming conventions, testing strategies, and common patterns. Use when extracting shared logic, building hook libraries, or standardizing component behavior.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 18/19.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, hooks, custom-hooks, logic-extraction, composition, reusable]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# React Custom Hooks

## When to use this skill

**Primary Use Case**: Extracting and reusing stateful logic across multiple components through custom hooks.

**Trigger Keywords**: custom hook, useXxx, hook composition, logic extraction, reusable hook, hook library, hook testing, hook patterns

**Applicable Situations**:
- Same stateful logic appears in multiple components
- Complex component logic obscures render logic
- Need to share behavior across unrelated components
- Building a component library with standard behaviors
- Encapsulating external library integrations

**Related Skills**: react-useeffect-master, react-19-hooks-patterns, react-composition-patterns

**When NOT to use**: For logic that doesn't involve hooks (use regular functions). For one-time logic that won't be reused. For render logic (use components instead).

## Prerequisites

### Required Tools
- Node.js (18.0.0 or higher)
- React 18/19

### Required Packages
```bash
npm install react@^18.0.0 react-dom@^18.0.0
npm install -D @testing-library/react @testing-library/react-hooks vitest
```

### Prior Knowledge
- Built-in React hooks (useState, useEffect, useCallback, useMemo)
- Rules of hooks
- Component composition

## Instructions

### Step 1: Identify Extractable Logic

Look for patterns: repeated state + effects, or complex logic in components.

```tsx
// BEFORE: Logic duplicated in two components
function UserProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchUser('current')
      .then(setUser)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  return <Profile user={user!} />;
}

function UserSettings() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchUser('current')
      .then(setUser)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  return <Settings user={user!} />;
}

// AFTER: Extract to custom hook
function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchUser('current')
      .then(setUser)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  return { user, loading, error };
}

function UserProfile() {
  const { user, loading, error } = useCurrentUser();
  if (loading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  return <Profile user={user!} />;
}
```

### Step 2: Follow Naming Conventions

Custom hooks must start with "use" to enable linting and clear intent.

```tsx
// Naming patterns:
// useSomething - noun for data/state hooks
function useWindowSize() { ... }
function useLocalStorage(key: string) { ... }
function useMediaQuery(query: string) { ... }

// useDoSomething - verb for action-oriented hooks
function useFetchData<T>(url: string) { ... }
function useToggle(initial: boolean) { ... }
function useDebounce<T>(value: T, delay: number) { ... }

// useOnSomething - for event-based hooks
function useOnClickOutside(ref: RefObject<HTMLElement>, handler: () => void) { ... }
function useOnKeyPress(key: string, handler: () => void) { ... }

// File organization
// src/hooks/useWindowSize.ts - one hook per file
// src/hooks/index.ts - barrel export
export { useWindowSize } from './useWindowSize';
export { useLocalStorage } from './useLocalStorage';
export { useDebounce } from './useDebounce';
```

### Step 3: Design Hook Interfaces

Create clear, flexible APIs for your hooks.

```tsx
// Single return value for simple hooks
function useToggle(initial = false): [boolean, () => void] {
  const [value, setValue] = useState(initial);
  const toggle = useCallback(() => setValue(v => !v), []);
  return [value, toggle];
}

// Object return for multiple values (more flexible)
interface UseAsyncResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

function useAsync<T>(
  asyncFn: () => Promise<T>,
  deps: DependencyList = []
): UseAsyncResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await asyncFn();
      setData(result);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, loading, error, refetch: execute };
}
```

### Step 4: Compose Hooks Together

Build complex hooks from simpler ones.

```tsx
// Base hooks
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

function useAsync<T>(asyncFn: () => Promise<T>) {
  // ... as defined above
}

// Composed hook: debounced search
function useDebouncedSearch<T>(
  searchFn: (query: string) => Promise<T[]>,
  delay = 300
) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, delay);
  
  const { data, loading, error } = useAsync(
    () => debouncedQuery ? searchFn(debouncedQuery) : Promise.resolve([]),
    [debouncedQuery]
  );

  return {
    query,
    setQuery,
    results: data ?? [],
    searching: loading,
    error
  };
}
```

## Examples

### Example 1: useLocalStorage Hook

**Scenario**: Persist state to localStorage with type safety.

```tsx
import { useState, useEffect, useCallback } from 'react';

function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  // Get stored value or use initial
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [initialValue, key]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Persist to localStorage
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore = value instanceof Function 
          ? value(storedValue) 
          : value;

        setStoredValue(valueToStore);
        
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
          // Dispatch custom event for cross-tab sync
          window.dispatchEvent(new StorageEvent('storage', { key }));
        }
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  // Remove from localStorage
  const removeValue = useCallback(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
        setStoredValue(initialValue);
      }
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  // Sync with other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key) {
        setStoredValue(readValue());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, readValue]);

  return [storedValue, setValue, removeValue];
}

// Usage
function Settings() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');
  const [preferences, setPreferences, clearPreferences] = useLocalStorage(
    'preferences',
    { notifications: true, autoSave: false }
  );

  return (
    <div>
      <button onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>
        Theme: {theme}
      </button>
      <button onClick={clearPreferences}>Reset Preferences</button>
    </div>
  );
}
```

**Explanation**: This hook handles SSR safety, cross-tab sync, error handling, and provides a familiar useState-like API with an additional remove function.

### Example 2: useIntersectionObserver Hook

**Scenario**: Track element visibility for lazy loading or analytics.

```tsx
import { useState, useEffect, useRef, RefObject } from 'react';

interface UseIntersectionOptions extends IntersectionObserverInit {
  freezeOnceVisible?: boolean;
}

interface IntersectionResult {
  isIntersecting: boolean;
  entry: IntersectionObserverEntry | null;
}

function useIntersectionObserver(
  options: UseIntersectionOptions = {}
): [RefObject<HTMLElement>, IntersectionResult] {
  const {
    threshold = 0,
    root = null,
    rootMargin = '0px',
    freezeOnceVisible = false
  } = options;

  const ref = useRef<HTMLElement>(null);
  const [result, setResult] = useState<IntersectionResult>({
    isIntersecting: false,
    entry: null
  });

  // Freeze state if already visible
  const frozen = result.isIntersecting && freezeOnceVisible;

  useEffect(() => {
    const element = ref.current;
    if (!element || frozen) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setResult({
          isIntersecting: entry.isIntersecting,
          entry
        });
      },
      { threshold, root, rootMargin }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold, root, rootMargin, frozen]);

  return [ref, result];
}

// Usage: Lazy load component
function LazySection({ children }: { children: React.ReactNode }) {
  const [ref, { isIntersecting }] = useIntersectionObserver({
    rootMargin: '100px',
    freezeOnceVisible: true
  });

  return (
    <section ref={ref as RefObject<HTMLElement>}>
      {isIntersecting ? children : <Placeholder />}
    </section>
  );
}

// Usage: Track impression
function TrackableCard({ id, children }: { id: string; children: React.ReactNode }) {
  const [ref, { isIntersecting }] = useIntersectionObserver({
    threshold: 0.5
  });
  const hasTracked = useRef(false);

  useEffect(() => {
    if (isIntersecting && !hasTracked.current) {
      analytics.track('card_viewed', { id });
      hasTracked.current = true;
    }
  }, [isIntersecting, id]);

  return <div ref={ref as RefObject<HTMLDivElement>}>{children}</div>;
}
```

**Production Considerations**:
- `freezeOnceVisible` prevents unnecessary observer updates
- Returns both boolean and full entry for flexibility
- Handles cleanup properly to prevent memory leaks

## Edge Cases

### Case 1: Infinite Loop from Dependencies

**Scenario**: Hook causes infinite re-renders.

**Symptoms**:
- "Maximum update depth exceeded" error
- Browser becomes unresponsive

**Handling Strategy**:
```tsx
// BAD: Creates new object every call, causing infinite loop
function useBadHook() {
  const config = { value: 1 }; // New object every render
  
  useEffect(() => {
    doSomething(config);
  }, [config]); // Dependency changes every render
}

// GOOD: Stabilize references
function useGoodHook() {
  const config = useMemo(() => ({ value: 1 }), []);
  
  useEffect(() => {
    doSomething(config);
  }, [config]);
}

// BEST: If config is static, move outside or remove dependency
const config = { value: 1 };

function useBestHook() {
  useEffect(() => {
    doSomething(config);
  }, []); // Empty deps since config never changes
}
```

### Case 2: Stale Closure in Callbacks

**Scenario**: Returned functions have stale state values.

**Root Cause**: Callback captures old closure values.

**Resolution**:
```tsx
// BAD: increment uses stale count
function useCounter() {
  const [count, setCount] = useState(0);
  
  // This captures count at creation time
  const increment = () => setCount(count + 1);
  
  return { count, increment };
}

// GOOD: Use functional update
function useCounter() {
  const [count, setCount] = useState(0);
  
  // Functional update always gets latest value
  const increment = useCallback(() => setCount(c => c + 1), []);
  
  return { count, increment };
}
```

## Troubleshooting

### Issue 1: Hook Called Conditionally Error

**Symptom**:
```
React Hook "useXxx" is called conditionally
```

**Solution**: Move condition inside hook, not around it.
```tsx
// BAD
function Component({ shouldFetch }: { shouldFetch: boolean }) {
  if (shouldFetch) {
    const data = useFetch('/api/data'); // Error!
  }
}

// GOOD
function useFetch(url: string | null) {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    if (!url) return;
    fetch(url).then(r => r.json()).then(setData);
  }, [url]);
  
  return data;
}

function Component({ shouldFetch }: { shouldFetch: boolean }) {
  const data = useFetch(shouldFetch ? '/api/data' : null);
}
```

### Issue 2: Hook Not Updating

**Symptom**: Component doesn't re-render when hook state changes.

**Cause**: Returning unstable references or mutating state.

**Solution**:
```tsx
// BAD: Mutating instead of creating new state
function useBadList() {
  const [items, setItems] = useState<string[]>([]);
  
  const addItem = (item: string) => {
    items.push(item); // Mutation!
    setItems(items); // Same reference, no re-render
  };
}

// GOOD: Create new array
function useGoodList() {
  const [items, setItems] = useState<string[]>([]);
  
  const addItem = useCallback((item: string) => {
    setItems(prev => [...prev, item]);
  }, []);
  
  return { items, addItem };
}
```

## Best Practices

### 1. Start Simple, Extract When Needed

**Why**: Premature abstraction creates unnecessary complexity.

**How**:
```tsx
// Start with logic in component
function MyComponent() {
  const [value, setValue] = useState('');
  // Use it here first
}

// Extract only when:
// 1. Same logic appears in 2+ places
// 2. Logic is complex enough to test separately
// 3. Hook could be useful in other projects
```

### 2. Return Stable References

**Why**: Prevents unnecessary re-renders in consuming components.

**How**:
```tsx
function useUser(userId: string) {
  const [user, setUser] = useState<User | null>(null);
  
  // Memoize callbacks
  const updateName = useCallback((name: string) => {
    setUser(u => u ? { ...u, name } : null);
  }, []);
  
  // Memoize return object
  return useMemo(() => ({
    user,
    updateName
  }), [user, updateName]);
}
```

### 3. Handle All States

**Why**: Hooks should provide complete state information.

**How**:
```tsx
interface AsyncState<T> {
  status: 'idle' | 'loading' | 'success' | 'error';
  data: T | null;
  error: Error | null;
}

function useAsyncComplete<T>(
  asyncFn: () => Promise<T>
): AsyncState<T> & { execute: () => void } {
  const [state, setState] = useState<AsyncState<T>>({
    status: 'idle',
    data: null,
    error: null
  });
  
  // Consumers can check state.status for full picture
}
```

## Success Criteria

**Functional Requirements:**
- [ ] Custom hook extracts reusable logic
- [ ] Hook follows rules of hooks
- [ ] Hook handles all states (loading, error, success)
- [ ] Cleanup is performed on unmount

**Non-Functional Requirements:**
- [ ] Return values are stable (memoized)
- [ ] Hook is testable in isolation
- [ ] TypeScript types are accurate

**Code Quality:**
- [ ] Hook name starts with "use"
- [ ] Hook is in dedicated file
- [ ] Hook has JSDoc documentation

**Validation Commands:**
```bash
# ESLint hooks rules
npx eslint --rule 'react-hooks/rules-of-hooks: error' src/hooks/

# Run hook tests
npm test -- --grep "useMyHook"
```

## References

### Official Documentation
- [Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)

### Additional Reading
- [Building Your Own Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks#extracting-your-own-custom-hook-from-a-component)
- [Testing Custom Hooks](https://react-hooks-testing-library.com/)

### Related Skills
- [react-useeffect-master](../react-useeffect-master/SKILL.md)
- [react-19-hooks-patterns](../react-19-hooks-patterns/SKILL.md)
