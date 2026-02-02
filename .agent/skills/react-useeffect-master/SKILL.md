---
name: react-useeffect-master
description: Master React useEffect hook for managing side effects, cleanups, and lifecycle in functional components. Covers dependency arrays, cleanup patterns, async effects, common pitfalls, and best practices. Use when implementing data fetching, subscriptions, DOM manipulation, timers, or any side effects in React.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, React 18/19.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react, hooks, useEffect, side-effects, lifecycle, cleanup]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# React useEffect Mastery

## When to use this skill

**Primary Use Case**: Implementing side effects in React functional components including data fetching, subscriptions, DOM manipulation, timers, and external system synchronization.

**Trigger Keywords**: useEffect, side effects, cleanup, componentDidMount, componentWillUnmount, subscriptions, data fetching, event listeners, timers, intervals, dependency array, effect dependencies, memory leaks

**Applicable Situations**:
- Fetching data when component mounts or dependencies change
- Setting up and cleaning up event listeners
- Managing timers and intervals
- Subscribing to external data sources
- Synchronizing with browser APIs (localStorage, geolocation)
- Implementing animations or DOM manipulations
- Integrating with third-party libraries

**Related Skills**: react-19-hooks-patterns, react-rendering-perf, react-custom-hooks

**When NOT to use**: For derived state that can be computed during render (use useMemo instead), for simple event handlers (inline functions), or for state that doesn't require synchronization with external systems.

## Prerequisites

### Required Tools
- Node.js (18.0.0 or higher)
- npm/pnpm/yarn (latest)

### Required Packages
```bash
npm install react@^18.0.0 react-dom@^18.0.0
# Or for React 19
npm install react@^19.0.0 react-dom@^19.0.0
```

### Environment Requirements
- Modern browser or Node.js runtime
- React development environment (Vite, Next.js, CRA)

### Prior Knowledge
- React functional components basics
- JavaScript async/await patterns
- Understanding of component lifecycle concept

## Instructions

### Step 1: Understand Effect Execution Timing

useEffect runs after the component renders. The effect function executes after the DOM has been updated.

```tsx
import { useEffect, useState } from 'react';

function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Effect runs after every render where userId changes
  useEffect(() => {
    console.log('Effect running for userId:', userId);
    
    setLoading(true);
    fetchUser(userId)
      .then(setUser)
      .finally(() => setLoading(false));
    
    // Cleanup runs before effect re-runs or on unmount
    return () => {
      console.log('Cleanup for userId:', userId);
    };
  }, [userId]); // Dependency array

  if (loading) return <div>Loading...</div>;
  return <div>{user?.name}</div>;
}
```

**Expected Output:**
```
// On mount with userId="123"
Effect running for userId: 123

// When userId changes to "456"
Cleanup for userId: 123
Effect running for userId: 456
```

**Why this step**: Understanding when effects run and when cleanups execute is fundamental to avoiding bugs and memory leaks.

### Step 2: Master Dependency Arrays

The dependency array controls when your effect re-runs. Getting it right is crucial.

```tsx
// Empty array: runs only on mount (like componentDidMount)
useEffect(() => {
  initializeAnalytics();
}, []);

// No array: runs on every render (rarely what you want)
useEffect(() => {
  console.log('Runs on every render');
}); // Missing dependency array

// With dependencies: runs when any dependency changes
useEffect(() => {
  document.title = `${count} new messages`;
}, [count]);

// Common mistake: missing dependencies
const [query, setQuery] = useState('');
const [results, setResults] = useState([]);

// BAD: query is used but not in dependency array
useEffect(() => {
  search(query).then(setResults);
}, []); // ESLint will warn about this

// GOOD: include all dependencies
useEffect(() => {
  search(query).then(setResults);
}, [query]);
```

### Step 3: Implement Proper Cleanup Patterns

Always clean up subscriptions, timers, and event listeners to prevent memory leaks.

```tsx
function EventComponent() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    // Subscribe
    window.addEventListener('mousemove', handleMouseMove);

    // Cleanup: remove listener on unmount
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return <div>Position: {position.x}, {position.y}</div>;
}

// Timer cleanup
function Timer({ duration }: { duration: number }) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [duration]);

  return <div>{timeLeft}s remaining</div>;
}
```

### Step 4: Handle Async Operations Correctly

Effects cannot be async directly. Use proper patterns for async operations.

```tsx
function AsyncDataComponent({ id }: { id: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Track if effect is still active
    let isActive = true;
    const controller = new AbortController();

    async function fetchData() {
      try {
        const response = await fetch(`/api/data/${id}`, {
          signal: controller.signal
        });
        const result = await response.json();
        
        // Only update state if still mounted
        if (isActive) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (isActive && err.name !== 'AbortError') {
          setError(err as Error);
        }
      }
    }

    fetchData();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [id]);

  if (error) return <div>Error: {error.message}</div>;
  if (!data) return <div>Loading...</div>;
  return <div>{JSON.stringify(data)}</div>;
}
```

## Examples

### Example 1: WebSocket Connection

**Scenario**: Managing a WebSocket connection with automatic reconnection.

```tsx
import { useEffect, useState, useCallback } from 'react';

interface Message {
  id: string;
  content: string;
  timestamp: number;
}

function useWebSocket(url: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    function connect() {
      ws = new WebSocket(url);

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);
      };

      ws.onmessage = (event) => {
        const message: Message = JSON.parse(event.data);
        setMessages(prev => [...prev, message]);
      };

      ws.onerror = (event) => {
        setError(new Error('WebSocket error'));
      };

      ws.onclose = () => {
        setIsConnected(false);
        // Attempt reconnection after 3 seconds
        reconnectTimeout = setTimeout(connect, 3000);
      };
    }

    connect();

    return () => {
      clearTimeout(reconnectTimeout);
      if (ws) {
        ws.close();
      }
    };
  }, [url]);

  const sendMessage = useCallback((content: string) => {
    // Implementation for sending messages
  }, []);

  return { messages, isConnected, error, sendMessage };
}
```

**Explanation**: This pattern properly handles WebSocket lifecycle, automatic reconnection, and cleanup on unmount.

### Example 2: Intersection Observer for Lazy Loading

**Scenario**: Implementing lazy loading with Intersection Observer API.

```tsx
import { useEffect, useRef, useState } from 'react';

function LazyImage({ src, alt, placeholder }: {
  src: string;
  alt: string;
  placeholder: string;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!imgRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: '100px', threshold: 0.1 }
    );

    observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={imgRef} style={{ minHeight: 200 }}>
      {isInView ? (
        <img
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          style={{ opacity: isLoaded ? 1 : 0, transition: 'opacity 0.3s' }}
        />
      ) : (
        <img src={placeholder} alt="Loading..." />
      )}
    </div>
  );
}
```

**Production Considerations**:
- Disconnect observer when element is in view to save resources
- Use rootMargin to start loading before element is visible
- Include fallback for browsers without IntersectionObserver support

## Edge Cases

### Case 1: Stale Closure Problem

**Scenario**: Using outdated values inside effects due to closures.

**Symptoms**:
- State values inside effects don't update as expected
- Logging shows old values
- Dependent calculations use stale data

**Handling Strategy**:
```tsx
// BAD: Stale closure
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // count is always 0 here (stale closure)
      setCount(count + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []); // Missing count dependency

  return <div>{count}</div>;
}

// GOOD: Use functional update
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // Functional update always gets latest value
      setCount(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return <div>{count}</div>;
}
```

### Case 2: Race Conditions in Async Effects

**Scenario**: Multiple async requests where older responses arrive after newer ones.

**Root Cause**: Fast user input or prop changes trigger multiple requests, responses arrive out of order.

**Resolution**:
```tsx
function SearchResults({ query }: { query: string }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function search() {
      try {
        const data = await fetch(`/api/search?q=${query}`, {
          signal: controller.signal
        }).then(r => r.json());
        
        if (!cancelled) {
          setResults(data);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
        }
      }
    }

    search();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [query]);

  return <ul>{results.map(r => <li key={r.id}>{r.name}</li>)}</ul>;
}
```

## Troubleshooting

### Issue 1: Infinite Re-render Loop

**Symptom**:
```
Error: Maximum update depth exceeded
```

**Possible Causes**:
1. State update in effect without proper dependencies
2. Object/array in dependency array that recreates each render

**Solution**:
```tsx
// BAD: Object recreated each render
const options = { threshold: 0.5 };
useEffect(() => {
  setupObserver(options);
}, [options]); // Infinite loop

// GOOD: Memoize the object or move inside effect
const options = useMemo(() => ({ threshold: 0.5 }), []);
useEffect(() => {
  setupObserver(options);
}, [options]);

// OR move object creation inside effect
useEffect(() => {
  const options = { threshold: 0.5 };
  setupObserver(options);
}, []);
```

### Issue 2: Memory Leak Warning

**Symptom**:
```
Warning: Can't perform a React state update on an unmounted component
```

**Solution**:
```tsx
useEffect(() => {
  let isMounted = true;

  fetchData().then(data => {
    if (isMounted) {
      setData(data);
    }
  });

  return () => {
    isMounted = false;
  };
}, []);
```

### Issue 3: Effect Not Running When Expected

**Symptom**: Effect doesn't re-run when dependencies appear to change.

**Cause**: Reference equality - objects/arrays with same content are different references.

**Solution**: Use primitive values or proper memoization.

## Best Practices

### 1. Follow the Exhaustive Deps Rule

**Why**: Missing dependencies cause stale closures and bugs.

**How**:
```tsx
// Install and enable ESLint plugin
// .eslintrc
{
  "plugins": ["react-hooks"],
  "rules": {
    "react-hooks/exhaustive-deps": "warn"
  }
}
```

**Anti-pattern to avoid**:
```tsx
// DO NOT DO THIS
// eslint-disable-next-line react-hooks/exhaustive-deps
useEffect(() => {
  doSomething(value);
}, []); // Intentionally ignoring value
```

### 2. Separate Concerns Into Multiple Effects

**Why**: Each effect should have a single responsibility for easier maintenance.

**How**:
```tsx
// GOOD: Separate effects for separate concerns
useEffect(() => {
  // Effect for fetching user data
  fetchUser(userId).then(setUser);
}, [userId]);

useEffect(() => {
  // Effect for analytics
  trackPageView(userId);
}, [userId]);
```

### 3. Use Custom Hooks for Reusable Effects

**Why**: Extract complex effect logic for reuse and testing.

**How**:
```tsx
function useDocumentTitle(title: string) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}

// Usage
function Page() {
  useDocumentTitle('My Page Title');
  return <div>Content</div>;
}
```

## Success Criteria

**Functional Requirements:**
- [ ] Effects run at correct times (mount, update, unmount)
- [ ] Cleanup functions execute before effect re-runs
- [ ] No memory leaks from subscriptions or timers
- [ ] Async operations are properly cancelled on cleanup

**Non-Functional Requirements:**
- [ ] Performance: No infinite loops or excessive re-renders
- [ ] Reliability: Race conditions are handled
- [ ] Maintainability: Effects are focused and well-separated

**Code Quality:**
- [ ] ESLint exhaustive-deps warnings are addressed
- [ ] Effects have proper cleanup when needed
- [ ] Dependencies are correctly specified

**Validation Commands:**
```bash
# Run ESLint to check for hook rule violations
npx eslint --ext .tsx,.ts src/ --rule 'react-hooks/exhaustive-deps: error'

# Run tests
npm test
```

## References

### Official Documentation
- [React useEffect Documentation](https://react.dev/reference/react/useEffect)
- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)

### Additional Reading
- [A Complete Guide to useEffect - Dan Abramov](https://overreacted.io/a-complete-guide-to-useeffect/)
- [React Hooks FAQ](https://react.dev/reference/react/hooks)

### Related Skills
- [react-19-hooks-patterns](../react-19-hooks-patterns/SKILL.md)
- [react-custom-hooks](../react-custom-hooks/SKILL.md)
- [react-rendering-perf](../react-rendering-perf/SKILL.md)
