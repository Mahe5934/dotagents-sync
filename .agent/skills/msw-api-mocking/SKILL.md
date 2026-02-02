---
name: msw-api-mocking
description: Mock Service Worker for API mocking in tests and development. Covers request handlers, response mocking, network error simulation, and test integration. Use when mocking HTTP APIs for testing, developing without backend, or simulating network conditions.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, MSW 2.x+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: msw
  category: testing
  runtime: nodejs
  platform: multi
  tags: [msw, api-mocking, testing, service-worker, http-mocking]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# MSW API Mocking

## When to use this skill

Use MSW to intercept and mock HTTP requests at the network level for testing and development.

**Primary Use Cases:**
- Mocking REST/GraphQL APIs in tests
- Developing frontend without backend
- Simulating error responses and edge cases
- Testing loading states and network conditions
- Integration testing with controlled responses

**Trigger Keywords:**
msw, mock service worker, api mock, http mock, request handler, response mock, network mock

**Related Skills:**
- `vitest-unit-testing` - Unit tests with MSW
- `playwright-e2e-testing` - E2E tests with API mocking
- `testing-library-patterns` - React component testing

---

## Prerequisites

```bash
npm install --save-dev msw@^2.3.0
npx msw init ./public --save  # For browser
```

---

## Instructions

### Step 1: Define Request Handlers

```typescript
// src/mocks/handlers.ts
import { http, HttpResponse, delay } from 'msw';

export const handlers = [
  // GET request handler
  http.get('/api/users', async () => {
    return HttpResponse.json({
      users: [
        { id: 1, name: 'John Doe', email: 'john@example.com' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
      ],
    });
  }),

  // GET with path parameters
  http.get('/api/users/:id', ({ params }) => {
    const { id } = params;
    return HttpResponse.json({
      id: Number(id),
      name: 'John Doe',
      email: 'john@example.com',
    });
  }),

  // POST request handler
  http.post('/api/users', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(
      { id: 3, ...body },
      { status: 201 }
    );
  }),

  // Simulate delay
  http.get('/api/slow', async () => {
    await delay(2000);
    return HttpResponse.json({ data: 'delayed' });
  }),

  // Error response
  http.get('/api/error', () => {
    return HttpResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }),
];
```

### Step 2: Setup Server for Tests

```typescript
// src/mocks/server.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

```typescript
// src/test/setup.ts
import { beforeAll, afterAll, afterEach } from 'vitest';
import { server } from '../mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    setupFiles: ['./src/test/setup.ts'],
  },
});
```

### Step 3: Override Handlers in Tests

```typescript
// src/services/userService.test.ts
import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { fetchUsers, createUser } from './userService';

describe('userService', () => {
  it('fetches users successfully', async () => {
    const users = await fetchUsers();

    expect(users).toHaveLength(2);
    expect(users[0].name).toBe('John Doe');
  });

  it('handles empty response', async () => {
    server.use(
      http.get('/api/users', () => {
        return HttpResponse.json({ users: [] });
      })
    );

    const users = await fetchUsers();
    expect(users).toHaveLength(0);
  });

  it('handles server error', async () => {
    server.use(
      http.get('/api/users', () => {
        return HttpResponse.json(
          { error: 'Server error' },
          { status: 500 }
        );
      })
    );

    await expect(fetchUsers()).rejects.toThrow('Failed to fetch users');
  });

  it('handles network error', async () => {
    server.use(
      http.get('/api/users', () => {
        return HttpResponse.error();
      })
    );

    await expect(fetchUsers()).rejects.toThrow();
  });
});
```

### Step 4: Browser Integration

```typescript
// src/mocks/browser.ts
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);
```

```typescript
// src/main.tsx
async function enableMocking() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./mocks/browser');
    return worker.start({
      onUnhandledRequest: 'bypass',
    });
  }
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});
```

---

## Examples

### Example 1: GraphQL Mocking

```typescript
import { graphql, HttpResponse } from 'msw';

export const graphqlHandlers = [
  graphql.query('GetUser', ({ variables }) => {
    return HttpResponse.json({
      data: {
        user: {
          id: variables.id,
          name: 'John Doe',
        },
      },
    });
  }),

  graphql.mutation('CreateUser', ({ variables }) => {
    return HttpResponse.json({
      data: {
        createUser: {
          id: '123',
          ...variables.input,
        },
      },
    });
  }),
];
```

### Example 2: Authentication Flow

```typescript
let isAuthenticated = false;

export const authHandlers = [
  http.post('/api/login', async ({ request }) => {
    const { email, password } = await request.json();

    if (email === 'user@example.com' && password === 'password') {
      isAuthenticated = true;
      return HttpResponse.json({ token: 'mock-jwt-token' });
    }

    return HttpResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }),

  http.get('/api/profile', () => {
    if (!isAuthenticated) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return HttpResponse.json({ name: 'John Doe' });
  }),

  http.post('/api/logout', () => {
    isAuthenticated = false;
    return new HttpResponse(null, { status: 204 });
  }),
];
```

---

## Edge Cases

### Case 1: Request Passthrough

```typescript
http.get('/api/external/*', () => {
  return passthrough(); // Let request go to actual server
})
```

### Case 2: Conditional Responses

```typescript
let callCount = 0;

http.get('/api/flaky', () => {
  callCount++;
  if (callCount < 3) {
    return HttpResponse.json({ error: 'Retry' }, { status: 503 });
  }
  return HttpResponse.json({ success: true });
});
```

---

## Troubleshooting

### Issue: Handlers not intercepting

**Solution:** Ensure server is started before tests and handlers match URL exactly.

### Issue: Request body undefined

**Solution:** Use `await request.json()` for JSON bodies.

---

## Best Practices

1. **Define handlers once**: Share across tests
2. **Override for edge cases**: Use `server.use()` in tests
3. **Reset after each test**: Prevent test pollution
4. **Handle unhandled requests**: Use `onUnhandledRequest: 'error'`
5. **Type request/response**: Define TypeScript interfaces

---

## Success Criteria

- [ ] All API mocks work in tests
- [ ] Handlers reset between tests
- [ ] Error scenarios covered
- [ ] Browser dev mocking works
- [ ] No unhandled request warnings

---

## References

- [MSW Documentation](https://mswjs.io/docs/)
- [MSW 2.0 Migration](https://mswjs.io/docs/migrations/1.x-to-2.x)
- [MSW Examples](https://mswjs.io/docs/recipes)
