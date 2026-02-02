---
name: jotai-atomic-state
description: Implement atomic state management with Jotai for React applications. Covers primitive atoms, derived atoms, async atoms, and integration patterns. Use when building React apps needing fine-grained state updates, minimal re-renders, or bottom-up state composition.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+, Jotai 2.x.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [jotai, state-management, atoms, react, reactive, minimal]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Jotai Atomic State Management

## When to use this skill

Use this skill when implementing atomic state management with Jotai for fine-grained React updates.

**Primary Use Cases:**
- Building UIs with many independent state pieces
- Avoiding prop drilling without context overhead
- Implementing derived/computed state
- Managing async state with atoms
- Building composable state primitives

**Trigger Keywords:**
Jotai, atoms, atomic state, useAtom, atom, derived state, primitive atom, async atom, atomWithStorage, fine-grained updates

**Applicable Situations:**
- **Form State**: Independent field atoms
- **Theme/Settings**: Persisted preference atoms
- **Multi-step Wizards**: Step-specific state atoms
- **Real-time Features**: Async atoms for subscriptions
- **UI State**: Modal, sidebar, tab state

**Related Skills:**
- `zustand-global-state` - Alternative state management
- `tanstack-query-server-state` - Server state
- `state-management-selection` - Decision matrix

**When NOT to use:**
- Server state caching (use TanStack Query)
- Simple prop passing (no need for state library)
- When Zustand's store pattern is preferred

---

## Prerequisites

### Required Packages

```bash
npm install jotai@^2.0.0
npm install jotai-devtools # Optional, for debugging

# For persistence
npm install jotai/utils # Part of jotai package
```

### Environment Requirements
- React 18+ (for concurrent features)
- Node.js 18+

---

## Instructions

### Step 1: Create Primitive Atoms

```tsx
// atoms/counter.ts
import { atom } from 'jotai';

// Primitive atom - holds a single value
export const countAtom = atom(0);

// Usage in component
import { useAtom } from 'jotai';

function Counter() {
  const [count, setCount] = useAtom(countAtom);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>Increment</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

### Step 2: Create Derived (Read-Only) Atoms

```tsx
// atoms/cart.ts
import { atom } from 'jotai';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

// Primitive atom for cart items
export const cartItemsAtom = atom<CartItem[]>([]);

// Derived atom - computed from cart items
export const cartTotalAtom = atom((get) => {
  const items = get(cartItemsAtom);
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

// Derived atom - item count
export const cartCountAtom = atom((get) => {
  const items = get(cartItemsAtom);
  return items.reduce((sum, item) => sum + item.quantity, 0);
});

// Usage
import { useAtomValue } from 'jotai';

function CartSummary() {
  const total = useAtomValue(cartTotalAtom); // Read-only
  const count = useAtomValue(cartCountAtom);
  
  return (
    <div>
      <span>{count} items</span>
      <span>${total.toFixed(2)}</span>
    </div>
  );
}
```

### Step 3: Create Read-Write Derived Atoms

```tsx
// atoms/temperature.ts
import { atom } from 'jotai';

// Base atom in Celsius
export const celsiusAtom = atom(25);

// Derived read-write atom for Fahrenheit
export const fahrenheitAtom = atom(
  // Getter: read from celsius
  (get) => get(celsiusAtom) * (9 / 5) + 32,
  // Setter: write to celsius
  (get, set, newFahrenheit: number) => {
    const celsius = (newFahrenheit - 32) * (5 / 9);
    set(celsiusAtom, celsius);
  }
);

// Usage - both atoms stay in sync
function TemperatureConverter() {
  const [celsius, setCelsius] = useAtom(celsiusAtom);
  const [fahrenheit, setFahrenheit] = useAtom(fahrenheitAtom);
  
  return (
    <div>
      <label>
        Celsius:
        <input
          type="number"
          value={celsius}
          onChange={(e) => setCelsius(Number(e.target.value))}
        />
      </label>
      <label>
        Fahrenheit:
        <input
          type="number"
          value={fahrenheit}
          onChange={(e) => setFahrenheit(Number(e.target.value))}
        />
      </label>
    </div>
  );
}
```

### Step 4: Async Atoms for Data Fetching

```tsx
// atoms/user.ts
import { atom } from 'jotai';

interface User {
  id: number;
  name: string;
  email: string;
}

// Atom holding the user ID
export const userIdAtom = atom<number | null>(null);

// Async derived atom - fetches user data
export const userAtom = atom(async (get) => {
  const id = get(userIdAtom);
  if (id === null) return null;
  
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) throw new Error('Failed to fetch user');
  return response.json() as Promise<User>;
});

// Usage with Suspense
import { Suspense } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';

function UserProfile() {
  const user = useAtomValue(userAtom);
  
  if (!user) return <p>Select a user</p>;
  
  return (
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
}

function UserSelector() {
  const setUserId = useSetAtom(userIdAtom);
  
  return (
    <div>
      <button onClick={() => setUserId(1)}>Load User 1</button>
      <button onClick={() => setUserId(2)}>Load User 2</button>
    </div>
  );
}

function App() {
  return (
    <div>
      <UserSelector />
      <Suspense fallback={<p>Loading user...</p>}>
        <UserProfile />
      </Suspense>
    </div>
  );
}
```

### Step 5: Atom with Storage (Persistence)

```tsx
// atoms/settings.ts
import { atomWithStorage } from 'jotai/utils';

// Persisted to localStorage
export const themeAtom = atomWithStorage<'light' | 'dark'>('theme', 'light');

export const languageAtom = atomWithStorage('language', 'en');

export const sidebarOpenAtom = atomWithStorage('sidebarOpen', true);

// Usage - value persists across page reloads
function ThemeToggle() {
  const [theme, setTheme] = useAtom(themeAtom);
  
  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Current: {theme}
    </button>
  );
}
```

---

## Examples

### Example 1: Todo Application

```tsx
// atoms/todos.ts
import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

// Persisted todos
export const todosAtom = atomWithStorage<Todo[]>('todos', []);

// Filter atom
export const filterAtom = atom<'all' | 'active' | 'completed'>('all');

// Derived filtered todos
export const filteredTodosAtom = atom((get) => {
  const todos = get(todosAtom);
  const filter = get(filterAtom);
  
  switch (filter) {
    case 'active':
      return todos.filter(t => !t.completed);
    case 'completed':
      return todos.filter(t => t.completed);
    default:
      return todos;
  }
});

// Stats atom
export const todoStatsAtom = atom((get) => {
  const todos = get(todosAtom);
  return {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length,
  };
});

// Action atoms
export const addTodoAtom = atom(null, (get, set, text: string) => {
  const todos = get(todosAtom);
  set(todosAtom, [...todos, { id: crypto.randomUUID(), text, completed: false }]);
});

export const toggleTodoAtom = atom(null, (get, set, id: string) => {
  const todos = get(todosAtom);
  set(todosAtom, todos.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  ));
});

export const deleteTodoAtom = atom(null, (get, set, id: string) => {
  const todos = get(todosAtom);
  set(todosAtom, todos.filter(t => t.id !== id));
});
```

### Example 2: Form State with Validation

```tsx
// atoms/form.ts
import { atom } from 'jotai';

// Field atoms
export const emailAtom = atom('');
export const passwordAtom = atom('');
export const confirmPasswordAtom = atom('');

// Validation atoms
export const emailErrorAtom = atom((get) => {
  const email = get(emailAtom);
  if (!email) return null;
  if (!email.includes('@')) return 'Invalid email format';
  return null;
});

export const passwordErrorAtom = atom((get) => {
  const password = get(passwordAtom);
  if (!password) return null;
  if (password.length < 8) return 'Password must be at least 8 characters';
  return null;
});

export const confirmErrorAtom = atom((get) => {
  const password = get(passwordAtom);
  const confirm = get(confirmPasswordAtom);
  if (!confirm) return null;
  if (password !== confirm) return 'Passwords do not match';
  return null;
});

// Form validity
export const isFormValidAtom = atom((get) => {
  const email = get(emailAtom);
  const password = get(passwordAtom);
  const emailError = get(emailErrorAtom);
  const passwordError = get(passwordErrorAtom);
  const confirmError = get(confirmErrorAtom);
  
  return email && password && !emailError && !passwordError && !confirmError;
});

// Form data
export const formDataAtom = atom((get) => ({
  email: get(emailAtom),
  password: get(passwordAtom),
}));
```

---

## Edge Cases

### Case 1: Circular Dependencies

**Scenario**: Two atoms depend on each other.

**Handling:**
```tsx
// Avoid circular dependencies by restructuring
// BAD - circular
const aAtom = atom((get) => get(bAtom) + 1);
const bAtom = atom((get) => get(aAtom) + 1); // Error!

// GOOD - use a base atom
const baseAtom = atom(0);
const aAtom = atom((get) => get(baseAtom) + 1);
const bAtom = atom((get) => get(baseAtom) + 2);
```

### Case 2: Stale Closures in Setters

**Handling:**
```tsx
// Use functional updates
const countAtom = atom(0);

// In component - WRONG
setCount(count + 1); // May use stale count

// CORRECT
setCount((prev) => prev + 1); // Always current value
```

---

## Troubleshooting

### Issue 1: Component Not Re-rendering

**Cause**: Using atom value directly instead of useAtom

**Solution:**
```tsx
// WRONG
const value = myAtom; // This is the atom, not the value

// CORRECT
const [value] = useAtom(myAtom);
// or
const value = useAtomValue(myAtom);
```

### Issue 2: Async Atom Suspends Forever

**Cause**: Missing Suspense boundary

**Solution:** Wrap async atom consumers in Suspense:
```tsx
<Suspense fallback={<Loading />}>
  <AsyncComponent />
</Suspense>
```

### Issue 3: Storage Atom Hydration Mismatch

**Cause**: Server/client value difference

**Solution:** Use `atomWithStorage` with `getOnInit: false` in SSR:
```tsx
const themeAtom = atomWithStorage('theme', 'light', undefined, {
  getOnInit: false,
});
```

---

## Best Practices

### 1. Colocate Related Atoms

```tsx
// atoms/cart.ts - keep cart atoms together
export const cartItemsAtom = atom<CartItem[]>([]);
export const cartTotalAtom = atom((get) => /* ... */);
export const addToCartAtom = atom(null, (get, set, item) => /* ... */);
```

### 2. Use Action Atoms for Complex Updates

```tsx
// Write-only atom for actions
export const resetFormAtom = atom(null, (get, set) => {
  set(emailAtom, '');
  set(passwordAtom, '');
  set(confirmPasswordAtom, '');
});
```

### 3. Prefer useAtomValue and useSetAtom

```tsx
// When you only need to read
const count = useAtomValue(countAtom);

// When you only need to write
const setCount = useSetAtom(countAtom);
```

---

## Success Criteria

- [ ] Primitive atoms created for base state
- [ ] Derived atoms compute values without duplication
- [ ] Async atoms integrate with Suspense
- [ ] Storage atoms persist correctly
- [ ] No circular dependencies between atoms
- [ ] Components re-render only when needed
- [ ] Action atoms encapsulate complex updates

---

## References

### Official Documentation
- [Jotai Documentation](https://jotai.org/)
- [Jotai Utilities](https://jotai.org/docs/utilities/storage)
- [Jotai DevTools](https://jotai.org/docs/tools/devtools)

### Related Skills
- [zustand-global-state](../zustand-global-state/SKILL.md)
- [tanstack-query-server-state](../tanstack-query-server-state/SKILL.md)
- [state-management-selection](../state-management-selection/SKILL.md)
