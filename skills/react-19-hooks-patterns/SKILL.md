---
name: react-19-hooks-patterns
description: Master React 19 hooks patterns including use(), useOptimistic(), useFormStatus(), and custom hooks. Covers hook composition, performance optimization, and integration with Server Components. Use when building interactive Client Components that need state, effects, or custom logic.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 19, and TypeScript 5.0+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, hooks, useState, useEffect, use, useOptimistic, custom-hooks, react-19]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# React 19 Hooks Patterns

## When to use this skill

Use this skill when implementing React hooks in Client Components for state management, side effects, and reusable logic in React 19 applications.

**Primary Use Cases:**
- Managing component-level state with useState and useReducer
- Handling side effects with useEffect and useLayoutEffect
- Using new React 19 hooks: use(), useOptimistic(), useFormStatus()
- Creating custom hooks for reusable logic
- Optimizing performance with useMemo, useCallback, and useTransition

**Trigger Keywords:**
React hooks, useState, useEffect, useCallback, useMemo, useRef, custom hooks, use hook, useOptimistic, useFormStatus, useTransition, React 19 hooks, hook patterns

**Applicable Situations:**
- **Form handling**: Managing form state and validation
- **Data fetching**: Client-side data fetching with use() hook
- **Optimistic updates**: UI that updates before server confirms
- **Performance**: Preventing unnecessary re-renders
- **Shared logic**: Extracting reusable behavior into custom hooks
- **Animation state**: Managing animation triggers and states

**Related Skills:**
- `react-19-server-components` - Server Component patterns
- `tanstack-query-server-state` - Server state management
- `zustand-global-state` - Global state management
- `zod-form-validation` - Form validation patterns

**When NOT to use:**
- Server Components that do not need client interactivity
- Static content with no user interaction
- Simple data display without state (use Server Components)
- Global app-wide state (use Zustand or context)

---

## Prerequisites

### Required Tools
- **Node.js** (version 18.17.0 or higher)
- **React** (version 19.0.0 or higher)
- **TypeScript** (version 5.0.0 or higher)

### Required Packages

```bash
npm install react@19 react-dom@19
npm install --save-dev @types/react@19 @types/react-dom@19
```

### Prior Knowledge
- Understanding of JavaScript closures and scope
- Familiarity with React component lifecycle
- Basic TypeScript knowledge

---

## Instructions

### Step 1: Use the new use() Hook for Async Data

React 19 introduces the `use()` hook for reading async data directly in Client Components.

```tsx
// components/UserProfile.tsx
'use client';

import { use, Suspense } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

// Create a promise for the user data
function fetchUser(userId: string): Promise<User> {
  return fetch(`/api/users/${userId}`).then((res) => res.json());
}

function UserCard({ userPromise }: { userPromise: Promise<User> }) {
  // use() suspends until the promise resolves
  const user = use(userPromise);

  return (
    <div className="user-card">
      <img src={user.avatar} alt={user.name} />
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
}

export default function UserProfile({ userId }: { userId: string }) {
  const userPromise = fetchUser(userId);

  return (
    <Suspense fallback={<div>Loading user...</div>}>
      <UserCard userPromise={userPromise} />
    </Suspense>
  );
}
```

**Why this step**: The `use()` hook reads promises and contexts during render. Unlike useEffect, it integrates with Suspense for cleaner async patterns.

### Step 2: Implement Optimistic Updates with useOptimistic

React 19's `useOptimistic()` enables instant UI updates before server confirmation.

```tsx
'use client';

import { useOptimistic, useTransition, useState } from 'react';

interface Message {
  id: string;
  text: string;
  sending?: boolean;
}

interface SendMessageAction {
  type: 'add';
  message: Message;
}

async function sendMessage(text: string): Promise<Message> {
  const response = await fetch('/api/messages', {
    method: 'POST',
    body: JSON.stringify({ text }),
    headers: { 'Content-Type': 'application/json' },
  });
  return response.json();
}

export default function MessageThread({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [isPending, startTransition] = useTransition();

  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state: Message[], newMessage: Message) => [...state, { ...newMessage, sending: true }]
  );

  const handleSubmit = async (formData: FormData) => {
    const text = formData.get('message') as string;

    // Optimistic update - show immediately
    const tempMessage: Message = {
      id: `temp-${Date.now()}`,
      text,
      sending: true,
    };

    startTransition(async () => {
      addOptimisticMessage(tempMessage);

      // Actually send to server
      const savedMessage = await sendMessage(text);

      // Update with real message from server
      setMessages((prev) => [...prev, savedMessage]);
    });
  };

  return (
    <div className="message-thread">
      <ul>
        {optimisticMessages.map((message) => (
          <li key={message.id} className={message.sending ? 'opacity-50' : ''}>
            {message.text}
            {message.sending && <span className="ml-2">Sending...</span>}
          </li>
        ))}
      </ul>

      <form action={handleSubmit}>
        <input
          type="text"
          name="message"
          placeholder="Type a message..."
          disabled={isPending}
        />
        <button type="submit" disabled={isPending}>
          Send
        </button>
      </form>
    </div>
  );
}
```

**Why this step**: Optimistic updates provide instant feedback. The UI updates immediately while the server request happens in the background, improving perceived performance.

### Step 3: Handle Form State with useFormStatus

Use `useFormStatus()` to track form submission state.

```tsx
'use client';

import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending, data, method, action } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`btn ${pending ? 'btn-disabled' : 'btn-primary'}`}
    >
      {pending ? (
        <>
          <span className="spinner" />
          Submitting...
        </>
      ) : (
        'Submit'
      )}
    </button>
  );
}

async function createUser(formData: FormData) {
  'use server';

  const name = formData.get('name');
  const email = formData.get('email');

  await db.users.create({ data: { name, email } });
}

export default function CreateUserForm() {
  return (
    <form action={createUser} className="space-y-4">
      <div>
        <label htmlFor="name">Name</label>
        <input type="text" id="name" name="name" required />
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" required />
      </div>

      <SubmitButton />
    </form>
  );
}
```

**Why this step**: `useFormStatus()` provides form submission state without prop drilling. The hook must be used in a component that is a child of the `<form>`.

### Step 4: Create Custom Hooks for Reusable Logic

Extract common patterns into custom hooks.

```tsx
// hooks/useLocalStorage.ts
'use client';

import { useState, useEffect, useCallback } from 'react';

function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  // Initialize state with stored value or initial value
  const [storedValue, setStoredValue] = useState<T>(() => {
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
  });

  // Update localStorage when state changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Remove value from localStorage
  const removeValue = useCallback(() => {
    setStoredValue(initialValue);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(key);
    }
  }, [key, initialValue]);

  return [storedValue, setStoredValue, removeValue];
}

export { useLocalStorage };
```

```tsx
// hooks/useDebounce.ts
'use client';

import { useState, useEffect } from 'react';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export { useDebounce };
```

```tsx
// hooks/useMediaQuery.ts
'use client';

import { useState, useEffect } from 'react';

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [query]);

  return matches;
}

export { useMediaQuery };
```

**Why this step**: Custom hooks encapsulate reusable logic, improving code organization and testability.

### Step 5: Optimize Performance with Memoization

Use useMemo and useCallback to prevent unnecessary re-renders.

```tsx
'use client';

import { useState, useMemo, useCallback, memo } from 'react';

interface Item {
  id: string;
  name: string;
  price: number;
  category: string;
}

interface ItemCardProps {
  item: Item;
  onSelect: (id: string) => void;
}

// Memoized child component
const ItemCard = memo(function ItemCard({ item, onSelect }: ItemCardProps) {
  console.log(`Rendering ItemCard: ${item.name}`);

  return (
    <div className="item-card" onClick={() => onSelect(item.id)}>
      <h3>{item.name}</h3>
      <p>${item.price.toFixed(2)}</p>
    </div>
  );
});

export default function ItemList({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Memoize filtered items
  const filteredItems = useMemo(() => {
    console.log('Filtering items...');
    return items.filter((item) =>
      item.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [items, filter]);

  // Memoize expensive computation
  const totalValue = useMemo(() => {
    console.log('Calculating total...');
    return filteredItems.reduce((sum, item) => sum + item.price, 0);
  }, [filteredItems]);

  // Memoize callback to prevent child re-renders
  const handleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  return (
    <div>
      <input
        type="text"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter items..."
      />

      <p>Total: ${totalValue.toFixed(2)}</p>

      <div className="item-grid">
        {filteredItems.map((item) => (
          <ItemCard key={item.id} item={item} onSelect={handleSelect} />
        ))}
      </div>
    </div>
  );
}
```

**Why this step**: Memoization prevents recalculations and re-renders when dependencies have not changed, improving performance in complex UIs.

---

## Examples

### Example 1: Infinite Scroll Hook

**Scenario**: Implement infinite scroll with a custom hook.

```tsx
// hooks/useInfiniteScroll.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseInfiniteScrollOptions<T> {
  fetchFn: (page: number) => Promise<T[]>;
  initialPage?: number;
  threshold?: number;
}

interface UseInfiniteScrollReturn<T> {
  items: T[];
  isLoading: boolean;
  error: Error | null;
  hasMore: boolean;
  loadMore: () => void;
  sentinelRef: React.RefObject<HTMLDivElement>;
}

function useInfiniteScroll<T>({
  fetchFn,
  initialPage = 1,
  threshold = 100,
}: UseInfiniteScrollOptions<T>): UseInfiniteScrollReturn<T> {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    setError(null);

    try {
      const newItems = await fetchFn(page);

      if (newItems.length === 0) {
        setHasMore(false);
      } else {
        setItems((prev) => [...prev, ...newItems]);
        setPage((prev) => prev + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch'));
    } finally {
      setIsLoading(false);
    }
  }, [fetchFn, page, isLoading, hasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: `${threshold}px` }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, threshold]);

  return { items, isLoading, error, hasMore, loadMore, sentinelRef };
}

// Usage
export default function PostFeed() {
  const fetchPosts = async (page: number) => {
    const res = await fetch(`/api/posts?page=${page}&limit=10`);
    return res.json();
  };

  const { items: posts, isLoading, error, hasMore, sentinelRef } = useInfiniteScroll({
    fetchFn: fetchPosts,
  });

  return (
    <div className="post-feed">
      {posts.map((post) => (
        <article key={post.id}>{post.title}</article>
      ))}

      <div ref={sentinelRef} className="h-4" />

      {isLoading && <div>Loading more...</div>}
      {error && <div>Error: {error.message}</div>}
      {!hasMore && <div>No more posts</div>}
    </div>
  );
}
```

**Expected Output:**
Posts load automatically as user scrolls. Loading indicator shows during fetch. "No more posts" displays when exhausted.

---

### Example 2: useReducer for Complex State

**Scenario**: Manage shopping cart state with useReducer.

```tsx
'use client';

import { useReducer, useCallback } from 'react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  total: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'quantity'> }
  | { type: 'REMOVE_ITEM'; payload: { id: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' };

function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        (item) => item.id === action.payload.id
      );

      let newItems: CartItem[];
      if (existingIndex >= 0) {
        newItems = state.items.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...state.items, { ...action.payload, quantity: 1 }];
      }

      return { items: newItems, total: calculateTotal(newItems) };
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(
        (item) => item.id !== action.payload.id
      );
      return { items: newItems, total: calculateTotal(newItems) };
    }

    case 'UPDATE_QUANTITY': {
      const newItems = state.items
        .map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
        .filter((item) => item.quantity > 0);
      return { items: newItems, total: calculateTotal(newItems) };
    }

    case 'CLEAR_CART':
      return { items: [], total: 0 };

    default:
      return state;
  }
}

export function useCart() {
  const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0 });

  const addItem = useCallback(
    (item: Omit<CartItem, 'quantity'>) => {
      dispatch({ type: 'ADD_ITEM', payload: item });
    },
    []
  );

  const removeItem = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { id } });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  return {
    items: state.items,
    total: state.total,
    itemCount: state.items.reduce((sum, item) => sum + item.quantity, 0),
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };
}
```

**Why this works**: useReducer centralizes state logic in a pure reducer function, making complex state transitions predictable and testable.

---

## Edge Cases

### Case 1: Stale Closures in useEffect

**Scenario**: Callback references outdated state values.

**Handling Strategy:**
```tsx
// WRONG - Stale state in interval
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      console.log(count); // Always logs initial value (0)
      setCount(count + 1); // Stuck at 1
    }, 1000);
    return () => clearInterval(id);
  }, []); // Missing dependency

  return <div>{count}</div>;
}

// CORRECT - Use functional update
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCount((prev) => prev + 1); // Always uses latest value
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <div>{count}</div>;
}

// CORRECT - Use ref for mutable value
function Counter() {
  const [count, setCount] = useState(0);
  const countRef = useRef(count);
  countRef.current = count;

  useEffect(() => {
    const id = setInterval(() => {
      console.log(countRef.current); // Always current value
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <div>{count}</div>;
}
```

### Case 2: Infinite Re-render Loops

**Scenario**: useEffect causes state update that triggers itself.

**Resolution:**
```tsx
// WRONG - Infinite loop
function BadComponent({ data }) {
  const [processed, setProcessed] = useState([]);

  useEffect(() => {
    setProcessed(data.map(transform)); // Runs every render
  }, [data.map(transform)]); // New array reference each time!

  return <ul>{processed.map(renderItem)}</ul>;
}

// CORRECT - Stable dependency
function GoodComponent({ data }) {
  const processed = useMemo(() => data.map(transform), [data]);
  return <ul>{processed.map(renderItem)}</ul>;
}
```

---

## Troubleshooting

### Issue 1: "Cannot update a component while rendering a different component"

**Symptom:**
Warning about updating state during render.

**Solution:**
```tsx
// WRONG - Setting state during render
function BadComponent({ value }) {
  const [state, setState] = useState(value);
  if (value !== state) {
    setState(value); // Error!
  }
}

// CORRECT - Use useEffect for derived state
function GoodComponent({ value }) {
  const [state, setState] = useState(value);

  useEffect(() => {
    setState(value);
  }, [value]);
}
```

### Issue 2: useEffect runs twice in development

**Symptom:**
Effects run twice in React 18+ Strict Mode.

**Solution:**
This is intentional for detecting side effect issues. Ensure effects are idempotent and have proper cleanup.

```tsx
useEffect(() => {
  const controller = new AbortController();

  fetch('/api/data', { signal: controller.signal })
    .then((res) => res.json())
    .then(setData)
    .catch((err) => {
      if (err.name !== 'AbortError') throw err;
    });

  return () => controller.abort(); // Cleanup on unmount
}, []);
```

---

## Best Practices

### 1. Follow the Rules of Hooks

**Why**: Hooks depend on stable call order for React to track state correctly.

**How:**
```tsx
// CORRECT - Hooks at top level
function Component({ show }) {
  const [value, setValue] = useState('');
  const computed = useMemo(() => process(value), [value]);

  if (!show) return null;
  return <div>{computed}</div>;
}

// WRONG - Conditional hook
function BadComponent({ show }) {
  if (!show) return null;
  const [value, setValue] = useState(''); // Breaks rules!
}
```

### 2. Use Custom Hooks for Reusable Logic

**Why**: Improves code organization, testability, and maintainability.

```tsx
// Extract reusable logic
function useFormField(initialValue: string, validate: (v: string) => string | null) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (touched) setError(validate(e.target.value));
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validate(value));
  };

  return { value, error, touched, handleChange, handleBlur };
}
```

### 3. Prefer Derived State Over Synced State

**Why**: Reduces state complexity and prevents synchronization bugs.

```tsx
// WRONG - Synced state
function BadComponent({ items }) {
  const [filteredItems, setFilteredItems] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setFilteredItems(items.filter(i => i.name.includes(filter)));
  }, [items, filter]);
}

// CORRECT - Derived state
function GoodComponent({ items }) {
  const [filter, setFilter] = useState('');
  const filteredItems = useMemo(
    () => items.filter(i => i.name.includes(filter)),
    [items, filter]
  );
}
```

---

## Success Criteria

- [ ] Hooks follow Rules of Hooks (top-level, consistent order)
- [ ] Custom hooks extract reusable logic
- [ ] useEffect has proper cleanup functions
- [ ] Performance hooks (useMemo, useCallback) used appropriately
- [ ] No stale closure issues in async operations
- [ ] React 19 hooks (use, useOptimistic) used correctly

---

## References

### Official Documentation
- [React Hooks Reference](https://react.dev/reference/react)
- [React 19 Release Notes](https://react.dev/blog/2024/04/25/react-19)
- [Rules of Hooks](https://react.dev/warnings/invalid-hook-call-warning)

### Related Skills
- [react-19-server-components](../react-19-server-components/SKILL.md)
- [tanstack-query-server-state](../tanstack-query-server-state/SKILL.md)
- [zustand-global-state](../zustand-global-state/SKILL.md)
