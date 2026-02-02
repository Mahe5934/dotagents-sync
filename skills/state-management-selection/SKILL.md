---
name: state-management-selection
description: Decision matrix for selecting the right state management solution for React applications. Compares Zustand, TanStack Query, Jotai, Context API, and Redux. Use when choosing state management strategy for a new project or evaluating current approach.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic decision guidance.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: decision
  runtime: nodejs
  platform: multi
  tags: [state-management, decision-matrix, zustand, tanstack-query, jotai, redux, react-context]
allowed-tools: Read Write
---

# State Management Selection

## When to use this skill

Use this skill when deciding which state management approach to use for a React application based on project requirements, team experience, and scalability needs.

**Primary Use Cases:**
- Starting a new React/Next.js project
- Evaluating current state management approach
- Migrating from one solution to another
- Architecting state for complex applications

**Trigger Keywords:**
State management, Zustand vs Redux, TanStack Query, React Context, Jotai, state architecture, global state

---

## Decision Matrix

### Quick Reference

| Solution | Best For | Complexity | Bundle Size |
|----------|----------|------------|-------------|
| **React Context** | Simple shared state, theming | Low | 0 KB (built-in) |
| **Zustand** | Client-side global state | Low | ~1 KB |
| **TanStack Query** | Server state, caching | Medium | ~12 KB |
| **Jotai** | Atomic/fine-grained state | Low | ~2 KB |
| **Redux Toolkit** | Complex state logic, DevTools | High | ~15 KB |

### Detailed Comparison

#### React Context API

**When to use:**
- Theming (dark mode, color schemes)
- User authentication state
- Locale/internationalization
- Simple app-wide settings

**When NOT to use:**
- Frequently updating state (causes re-renders)
- Complex state with many subscribers
- Server-fetched data

**Example:**
```tsx
const ThemeContext = createContext<'light' | 'dark'>('light');

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  return (
    <ThemeContext.Provider value={theme}>
      <Button onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </Button>
    </ThemeContext.Provider>
  );
}
```

---

#### Zustand

**When to use:**
- Client-side global state (cart, UI state, user preferences)
- Medium complexity applications
- TypeScript-first projects
- Need minimal boilerplate

**When NOT to use:**
- Server-fetched data (use TanStack Query)
- Very simple state (use useState)
- Need Redux DevTools exclusively

**Best for:**
- Shopping carts
- UI state (modals, sidebars)
- User session data
- Feature flags

```tsx
import { create } from 'zustand';

const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));
```

---

#### TanStack Query (React Query)

**When to use:**
- All server-fetched data
- Caching API responses
- Optimistic updates
- Pagination and infinite scroll
- Background data synchronization

**When NOT to use:**
- Client-only state (modals, form drafts)
- Non-API data
- Static configuration

**Best for:**
- API data fetching
- Real-time data synchronization
- Complex caching requirements

```tsx
import { useQuery } from '@tanstack/react-query';

function Users() {
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => fetch('/api/users').then(r => r.json()),
  });
}
```

---

#### Jotai

**When to use:**
- Fine-grained reactivity needed
- Many independent state atoms
- Bottom-up state composition
- Minimal re-renders critical

**When NOT to use:**
- Simple global state (use Zustand)
- Server state (use TanStack Query)
- Team unfamiliar with atomic patterns

**Best for:**
- Complex forms with many fields
- Highly interactive UIs
- State that derives from other state

```tsx
import { atom, useAtom } from 'jotai';

const countAtom = atom(0);
const doubleAtom = atom((get) => get(countAtom) * 2);

function Counter() {
  const [count, setCount] = useAtom(countAtom);
  const [double] = useAtom(doubleAtom);
}
```

---

#### Redux Toolkit

**When to use:**
- Very large applications with complex state
- Need time-travel debugging
- Team already knows Redux
- Strict state immutability required

**When NOT to use:**
- Small to medium applications (overkill)
- Greenfield projects (prefer Zustand)
- Server state (use TanStack Query)

**Best for:**
- Enterprise applications
- Complex state machines
- Teams with Redux experience

---

## Decision Flowchart

```
Is it server-fetched data?
├── YES → TanStack Query
└── NO → Is it simple theme/auth state?
    ├── YES → React Context
    └── NO → Is it global client state?
        ├── YES → Do you need atomic updates?
        │   ├── YES → Jotai
        │   └── NO → Zustand
        └── NO → Is it component-local?
            └── YES → useState/useReducer
```

---

## Recommended Combinations

### Modern Full-Stack App
- **Server State**: TanStack Query
- **Client State**: Zustand
- **Theme/Auth**: React Context

### Simple SPA
- **All State**: Zustand + useState

### Enterprise Application
- **Server State**: TanStack Query
- **Client State**: Redux Toolkit
- **Forms**: React Hook Form + Zod

---

## Migration Paths

### From Redux to Zustand
1. Identify slices that are pure client state
2. Migrate one slice at a time to Zustand stores
3. Keep TanStack Query for server data
4. Remove Redux when all client state migrated

### From Context to Zustand
1. Replace complex Context providers with Zustand stores
2. Keep Context for theme/simple shared state
3. Use selectors to prevent re-renders

---

## Success Criteria

- [ ] State solution matches data source (server vs client)
- [ ] Bundle size appropriate for project
- [ ] Team understands chosen solution
- [ ] Performance acceptable (no excessive re-renders)

---

## References

- [Zustand Documentation](https://docs.pmnd.rs/zustand)
- [TanStack Query Documentation](https://tanstack.com/query)
- [Jotai Documentation](https://jotai.org)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org)
