---
name: zustand-global-state
description: Implement lightweight global state management with Zustand. Covers store creation, selectors, middleware, and persistence. Use when managing client-side global state without prop drilling or complex context patterns.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+ and Zustand 4.x.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [zustand, state-management, react, global-state, store, middleware]
allowed-tools: Bash(npm:*) Read Write
---

# Zustand Global State Management

## When to use this skill

Use this skill when implementing lightweight global state management in React applications without the complexity of Redux or Context API boilerplate.

**Primary Use Cases:**
- Managing global application state (user, theme, settings)
- Sharing state between distant components
- Implementing shopping cart or notification systems
- Persisting state to localStorage
- Creating feature-specific micro-stores

**Trigger Keywords:**
Zustand, global state, state management, store, React state, client state, persist state, middleware, selectors

**Applicable Situations:**
- **Authentication state**: User session, tokens, permissions
- **UI state**: Theme, sidebar, modals, toast notifications
- **Cart/Wishlist**: E-commerce item management
- **Form drafts**: Auto-saving form data
- **Feature flags**: Runtime feature toggles

**Related Skills:**
- `tanstack-query-server-state` - Server state management
- `jotai-atomic-state` - Atomic state management
- `state-management-selection` - Decision matrix

**When NOT to use:**
- Server-fetched data (use TanStack Query)
- Form-local state (use React Hook Form)
- Deeply nested component state (use component state)

---

## Prerequisites

### Required Packages

```bash
npm install zustand@4
```

---

## Instructions

### Step 1: Create a Basic Store

```tsx
// stores/userStore.ts
import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isAuthenticated: false,

  login: (user) =>
    set({
      user,
      isAuthenticated: true,
    }),

  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
    }),

  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),
}));
```

### Step 2: Use Store in Components

```tsx
// components/UserProfile.tsx
'use client';

import { useUserStore } from '@/stores/userStore';

export default function UserProfile() {
  // Subscribe to specific state slices
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);

  if (!user) {
    return <p>Please log in</p>;
  }

  return (
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Step 3: Add Persistence Middleware

```tsx
// stores/settingsStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SettingsState {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: boolean;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setLanguage: (language: string) => void;
  toggleNotifications: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      language: 'en',
      notifications: true,

      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      toggleNotifications: () =>
        set((state) => ({ notifications: !state.notifications })),
    }),
    {
      name: 'app-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

### Step 4: Implement Computed Values and Selectors

```tsx
// stores/cartStore.ts
import { create } from 'zustand';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],

  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { ...item, quantity: 1 }] };
    }),

  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((i) => i.id !== id),
    })),

  updateQuantity: (id, quantity) =>
    set((state) => ({
      items: state.items
        .map((i) => (i.id === id ? { ...i, quantity } : i))
        .filter((i) => i.quantity > 0),
    })),

  clearCart: () => set({ items: [] }),
}));

// Selectors for derived state
export const selectCartTotal = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const selectCartItemCount = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);
```

```tsx
// components/CartSummary.tsx
'use client';

import { useCartStore, selectCartTotal, selectCartItemCount } from '@/stores/cartStore';

export default function CartSummary() {
  const items = useCartStore((state) => state.items);
  const total = useCartStore(selectCartTotal);
  const itemCount = useCartStore(selectCartItemCount);
  const clearCart = useCartStore((state) => state.clearCart);

  return (
    <div>
      <p>{itemCount} items in cart</p>
      <p>Total: ${total.toFixed(2)}</p>
      <button onClick={clearCart}>Clear Cart</button>
    </div>
  );
}
```

---

## Examples

### Example 1: Todo Store with Undo

```tsx
import { create } from 'zustand';
import { temporal } from 'zundo';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

interface TodoState {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
}

export const useTodoStore = create<TodoState>()(
  temporal(
    (set) => ({
      todos: [],
      addTodo: (text) =>
        set((state) => ({
          todos: [
            ...state.todos,
            { id: crypto.randomUUID(), text, completed: false },
          ],
        })),
      toggleTodo: (id) =>
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),
      deleteTodo: (id) =>
        set((state) => ({
          todos: state.todos.filter((t) => t.id !== id),
        })),
    }),
    { limit: 10 } // Keep 10 undo steps
  )
);
```

---

## Best Practices

### 1. Use Selectors to Prevent Re-renders

```tsx
// GOOD - Only re-renders when user.name changes
const userName = useUserStore((state) => state.user?.name);

// BAD - Re-renders on ANY store change
const { user } = useUserStore();
```

### 2. Keep Stores Focused

Create multiple small stores instead of one large store:
- `useUserStore` - Authentication state
- `useCartStore` - Shopping cart
- `useUIStore` - UI preferences

### 3. Use Immer for Complex Updates

```bash
npm install immer
```

```tsx
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const useStore = create(
  immer((set) => ({
    deeply: { nested: { value: 1 } },
    increment: () =>
      set((state) => {
        state.deeply.nested.value += 1;
      }),
  }))
);
```

---

## Success Criteria

- [ ] Store created with typed state and actions
- [ ] Selectors used to prevent unnecessary re-renders
- [ ] Persistence configured for appropriate state
- [ ] Stores are focused and single-purpose

---

## References

- [Zustand Documentation](https://docs.pmnd.rs/zustand/getting-started/introduction)
- [Zustand GitHub](https://github.com/pmndrs/zustand)
