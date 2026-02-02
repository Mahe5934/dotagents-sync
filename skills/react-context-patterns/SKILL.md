---
name: react-context-patterns
description: Master React Context API patterns for state sharing. Covers when to use Context vs Composition, Context splitting, performance optimization, and avoiding common pitfalls. Use when deciding between Context and prop drilling, or when experiencing Context-related performance issues.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 18/19.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, context, state-management, composition, provider, consumer]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# React Context Patterns

## When to use this skill

**Primary Use Case**: Deciding when and how to use React Context for state sharing, and implementing Context patterns that avoid common performance pitfalls.

**Trigger Keywords**: Context API, useContext, provider, consumer, prop drilling, global state, theme context, auth context, Context performance, Context composition

**Applicable Situations**:
- Sharing data across many components at different nesting levels
- Providing theme, locale, or user preferences app-wide
- Passing authentication state to protected components
- Avoiding prop drilling that goes through 3+ component levels
- Comparing Context vs state management libraries

**Related Skills**: state-management-selection, zustand-global-state, react-composition-patterns

**When NOT to use**: For frequently changing data that causes many re-renders (use Zustand/Jotai instead). For server state (use TanStack Query). For state used by only 2-3 components (just pass props).

## Prerequisites

### Required Tools
- Node.js (18.0.0 or higher)
- React DevTools browser extension

### Required Packages
```bash
npm install react@^18.0.0 react-dom@^18.0.0
npm install -D @types/react @types/react-dom
```

### Prior Knowledge
- React hooks basics
- Component composition concepts
- Understanding of React re-rendering

## Instructions

### Step 1: Understand When Context is the Right Choice

Context is best for infrequently changing data that many components need.

```tsx
// GOOD use cases for Context:
// 1. Theme (changes rarely, used everywhere)
// 2. Current user/auth state (changes on login/logout)
// 3. Locale/i18n settings (changes rarely)
// 4. Feature flags (set once on load)

// AVOID Context for:
// 1. Form input state (changes frequently)
// 2. Animation state (changes every frame)
// 3. Filtered list results (changes on each keystroke)
// 4. Data only used by nearby components

// Decision tree:
function shouldUseContext(state: StateCriteria): Decision {
  if (state.changesFrequently) {
    return "Use Zustand, Jotai, or local state";
  }
  if (state.onlyUsedByNearbyComponents) {
    return "Pass as props";
  }
  if (state.isPurelyServerData) {
    return "Use TanStack Query";
  }
  if (state.neededByManyDistantComponents) {
    return "Context is a good fit";
  }
  return "Consider composition first";
}
```

### Step 2: Try Composition Before Context

Often, better component structure eliminates the need for Context.

```tsx
// PROBLEM: Deep prop drilling
function App() {
  const [user, setUser] = useState<User | null>(null);
  return <Layout user={user} setUser={setUser} />;
}

function Layout({ user, setUser }) {
  return <Main user={user} setUser={setUser} />;
}

function Main({ user, setUser }) {
  return <Sidebar user={user} setUser={setUser} />;
}

function Sidebar({ user, setUser }) {
  return <UserProfile user={user} onLogout={() => setUser(null)} />;
}

// SOLUTION 1: Composition (no Context needed!)
function App() {
  const [user, setUser] = useState<User | null>(null);
  
  return (
    <Layout
      sidebar={
        <UserProfile 
          user={user} 
          onLogout={() => setUser(null)} 
        />
      }
    >
      <MainContent />
    </Layout>
  );
}

function Layout({ sidebar, children }: { 
  sidebar: ReactNode; 
  children: ReactNode 
}) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}
```

### Step 3: Implement Context with Type Safety

When Context is the right choice, implement it safely.

```tsx
import { 
  createContext, 
  useContext, 
  useState, 
  useCallback,
  useMemo,
  ReactNode 
} from 'react';

// Define types
interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: Credentials) => Promise<void>;
  logout: () => void;
}

// Create context with undefined default
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook with runtime check
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (credentials: Credentials) => {
    const user = await authApi.login(credentials);
    setUser(user);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    authApi.logout();
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo<AuthContextType>(() => ({
    user,
    isAuthenticated: user !== null,
    login,
    logout
  }), [user, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
```

### Step 4: Split Context to Optimize Performance

Separate frequently and infrequently changing data.

```tsx
// BAD: One big context causes all consumers to re-render
interface AppContextType {
  user: User | null;
  theme: Theme;
  notifications: Notification[];  // Changes frequently
  settings: Settings;
}

// GOOD: Split into separate contexts
const UserContext = createContext<User | null>(null);
const ThemeContext = createContext<Theme>('light');
const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

// Components only subscribe to what they need
function Header() {
  const user = useContext(UserContext);  // Only re-renders on user change
  return <h1>Hello, {user?.name}</h1>;
}

function NotificationBell() {
  const { notifications } = useNotifications();  // Only re-renders on notification change
  return <span>({notifications.length})</span>;
}
```

## Examples

### Example 1: Theme Context with Performance Optimization

**Scenario**: Implementing a theme switcher that doesn't cause unnecessary re-renders.

```tsx
import { createContext, useContext, useState, useMemo, useCallback, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeColors {
  background: string;
  foreground: string;
  primary: string;
}

const themes: Record<Exclude<Theme, 'system'>, ThemeColors> = {
  light: { background: '#fff', foreground: '#000', primary: '#0066cc' },
  dark: { background: '#1a1a1a', foreground: '#fff', primary: '#66b3ff' }
};

// Split: theme value vs theme setter
const ThemeContext = createContext<Theme>('system');
const ThemeSetterContext = createContext<(theme: Theme) => void>(() => {});

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export function useThemeSetter(): (theme: Theme) => void {
  return useContext(ThemeSetterContext);
}

// Hook for resolved colors
export function useThemeColors(): ThemeColors {
  const theme = useTheme();
  return useMemo(() => {
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? themes.dark : themes.light;
    }
    return themes[theme];
  }, [theme]);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('system');

  // Stable setter reference
  const setThemeStable = useCallback((newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  }, []);

  return (
    <ThemeContext.Provider value={theme}>
      <ThemeSetterContext.Provider value={setThemeStable}>
        {children}
      </ThemeSetterContext.Provider>
    </ThemeContext.Provider>
  );
}

// Usage: Button only re-renders when theme changes
function ThemeToggle() {
  const theme = useTheme();
  const setTheme = useThemeSetter();
  
  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      Current: {theme}
    </button>
  );
}

// This component only uses colors, doesn't care about setter
function ThemedCard({ children }: { children: ReactNode }) {
  const colors = useThemeColors();
  return (
    <div style={{ background: colors.background, color: colors.foreground }}>
      {children}
    </div>
  );
}
```

**Explanation**: By splitting the setter into a separate context, components that only read the theme don't re-render when other components call the setter.

### Example 2: Compound Component Pattern with Context

**Scenario**: Building a flexible Tabs component using internal Context.

```tsx
import { 
  createContext, 
  useContext, 
  useState, 
  useCallback, 
  useMemo,
  ReactNode,
  Children,
  isValidElement
} from 'react';

interface TabsContextType {
  activeTab: string;
  setActiveTab: (id: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within Tabs');
  }
  return context;
}

// Main container
interface TabsProps {
  defaultTab?: string;
  children: ReactNode;
  onChange?: (tabId: string) => void;
}

function Tabs({ defaultTab, children, onChange }: TabsProps) {
  const [activeTab, setActiveTabState] = useState(defaultTab || '');

  const setActiveTab = useCallback((id: string) => {
    setActiveTabState(id);
    onChange?.(id);
  }, [onChange]);

  const value = useMemo(() => ({ activeTab, setActiveTab }), [activeTab, setActiveTab]);

  return (
    <TabsContext.Provider value={value}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

// Tab list
function TabList({ children }: { children: ReactNode }) {
  return <div role="tablist" className="tab-list">{children}</div>;
}

// Individual tab button
interface TabProps {
  id: string;
  children: ReactNode;
}

function Tab({ id, children }: TabProps) {
  const { activeTab, setActiveTab } = useTabsContext();
  const isActive = activeTab === id;
  
  return (
    <button
      role="tab"
      aria-selected={isActive}
      className={`tab ${isActive ? 'active' : ''}`}
      onClick={() => setActiveTab(id)}
    >
      {children}
    </button>
  );
}

// Tab panel
interface TabPanelProps {
  id: string;
  children: ReactNode;
}

function TabPanel({ id, children }: TabPanelProps) {
  const { activeTab } = useTabsContext();
  
  if (activeTab !== id) return null;
  
  return (
    <div role="tabpanel" className="tab-panel">
      {children}
    </div>
  );
}

// Attach sub-components
Tabs.List = TabList;
Tabs.Tab = Tab;
Tabs.Panel = TabPanel;

// Usage
function App() {
  return (
    <Tabs defaultTab="overview">
      <Tabs.List>
        <Tabs.Tab id="overview">Overview</Tabs.Tab>
        <Tabs.Tab id="features">Features</Tabs.Tab>
        <Tabs.Tab id="pricing">Pricing</Tabs.Tab>
      </Tabs.List>
      
      <Tabs.Panel id="overview">
        <h2>Overview Content</h2>
      </Tabs.Panel>
      <Tabs.Panel id="features">
        <h2>Features Content</h2>
      </Tabs.Panel>
      <Tabs.Panel id="pricing">
        <h2>Pricing Content</h2>
      </Tabs.Panel>
    </Tabs>
  );
}
```

**Production Considerations**:
- Context is scoped to the Tabs wrapper, not global
- Good for component libraries where internal state should be hidden
- Easy to use without exposing implementation details

## Edge Cases

### Case 1: Context Value Changes Too Often

**Scenario**: Context value object is recreated every render.

**Symptoms**:
- All consumers re-render on every parent render
- Performance degrades with more consumers

**Handling Strategy**:
```tsx
// BAD: New object every render
function BadProvider({ children }) {
  const [count, setCount] = useState(0);
  
  // This object is new every render!
  return (
    <MyContext.Provider value={{ count, setCount }}>
      {children}
    </MyContext.Provider>
  );
}

// GOOD: Memoized value
function GoodProvider({ children }) {
  const [count, setCount] = useState(0);
  
  const value = useMemo(() => ({ 
    count, 
    setCount 
  }), [count]); // setCount is stable from useState
  
  return (
    <MyContext.Provider value={value}>
      {children}
    </MyContext.Provider>
  );
}
```

### Case 2: Deeply Nested Providers

**Scenario**: Multiple contexts create "provider hell".

**Root Cause**: Each feature adds another wrapper.

**Resolution**:
```tsx
// BAD: Provider pyramid of doom
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <SettingsProvider>
            <AnalyticsProvider>
              <AppContent />
            </AnalyticsProvider>
          </SettingsProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

// GOOD: Compose providers
function composeProviders(...providers: React.ComponentType<{ children: ReactNode }>[]) {
  return ({ children }: { children: ReactNode }) =>
    providers.reduceRight(
      (acc, Provider) => <Provider>{acc}</Provider>,
      children
    );
}

const AppProviders = composeProviders(
  ThemeProvider,
  AuthProvider,
  NotificationProvider,
  SettingsProvider,
  AnalyticsProvider
);

function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
```

## Troubleshooting

### Issue 1: "Cannot read property of undefined" Error

**Symptom**:
```
TypeError: Cannot read property 'user' of undefined
```

**Cause**: Component using context outside of provider.

**Solution**:
```tsx
// Add runtime check in custom hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider. ' +
      'Make sure to wrap your component tree with <AuthProvider>.'
    );
  }
  return context;
}
```

### Issue 2: Stale Context Value

**Symptom**: Context value shows old data after update.

**Cause**: Using context value in callback without dependency.

**Solution**:
```tsx
// BAD: Stale closure
function Component() {
  const { count } = useMyContext();
  
  const handleClick = () => {
    // count is always the initial value
    console.log(count);
  };
  
  return <button onClick={handleClick}>Log Count</button>;
}

// GOOD: Include in dependency or use ref
function Component() {
  const { count } = useMyContext();
  
  const handleClick = useCallback(() => {
    console.log(count);
  }, [count]);
  
  return <button onClick={handleClick}>Log Count</button>;
}
```

### Issue 3: Context Causing Cascade Re-renders

**Symptom**: Entire app re-renders when any context value changes.

**Solution**: Split context or use selector pattern.
```tsx
// Use use-context-selector library for selective subscriptions
import { createContext, useContextSelector } from 'use-context-selector';

const MyContext = createContext({ user: null, settings: {} });

// Component only re-renders when user.name changes
function UserName() {
  const name = useContextSelector(MyContext, ctx => ctx.user?.name);
  return <span>{name}</span>;
}
```

## Best Practices

### 1. Provide Meaningful Default Values

**Why**: Helps with testing and prevents crashes.

**How**:
```tsx
// For required contexts, use undefined + runtime check
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// For optional contexts with sensible defaults
const ThemeContext = createContext<Theme>('light');

// For testing: export a test provider
export function TestAuthProvider({ 
  children, 
  user = mockUser 
}: { 
  children: ReactNode; 
  user?: User 
}) {
  const value = useMemo(() => ({
    user,
    isAuthenticated: true,
    login: async () => {},
    logout: () => {}
  }), [user]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
```

### 2. Keep Context Values Flat

**Why**: Deep objects make it harder to optimize re-renders.

**How**:
```tsx
// BAD: Nested object
interface ContextValue {
  user: {
    profile: {
      settings: {
        theme: string;
      };
    };
  };
}

// GOOD: Flat structure or multiple contexts
const UserContext = createContext<User | null>(null);
const SettingsContext = createContext<Settings>(defaultSettings);
const ThemeContext = createContext<Theme>('light');
```

### 3. Document Context Dependencies

**Why**: Makes it clear what providers are required.

```tsx
/**
 * Dashboard page component.
 * 
 * Required providers:
 * - AuthProvider (for user data)
 * - ThemeProvider (for styling)
 * - AnalyticsProvider (for tracking)
 */
export function Dashboard() {
  const { user } = useAuth();
  const theme = useTheme();
  // ...
}
```

## Success Criteria

**Functional Requirements:**
- [ ] Context provides data to all consuming components
- [ ] Context updates trigger consumer re-renders
- [ ] Custom hooks provide type-safe access
- [ ] Runtime errors caught for missing providers

**Non-Functional Requirements:**
- [ ] Only affected consumers re-render on context change
- [ ] Context value object is memoized
- [ ] No unnecessary provider nesting

**Code Quality:**
- [ ] TypeScript types are correct
- [ ] Custom hooks handle undefined context
- [ ] Context split by update frequency

**Validation Commands:**
```bash
# Type check
npx tsc --noEmit

# Run tests
npm test

# Check for missing context warnings in tests
npm test -- --silent 2>&1 | grep "must be used within"
```

## References

### Official Documentation
- [React Context Documentation](https://react.dev/reference/react/createContext)
- [useContext Hook](https://react.dev/reference/react/useContext)
- [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)

### Additional Reading
- [Before You Use Context](https://react.dev/learn/passing-data-deeply-with-context#before-you-use-context)
- [How to use React Context effectively](https://kentcdodds.com/blog/how-to-use-react-context-effectively)

### Related Skills
- [react-composition-patterns](../react-composition-patterns/SKILL.md)
- [state-management-selection](../state-management-selection/SKILL.md)
- [zustand-global-state](../zustand-global-state/SKILL.md)
