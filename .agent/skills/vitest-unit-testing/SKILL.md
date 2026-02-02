---
name: vitest-unit-testing
description: Implement unit testing with Vitest for TypeScript and JavaScript applications. Covers test structure, assertions, mocking, spies, configuration, and best practices. Use when writing unit tests, validating functions, testing components in isolation, or setting up a test framework.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Vitest 1.x+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: vitest
  category: testing
  runtime: nodejs
  platform: multi
  tags: [vitest, unit-testing, typescript, tdd, mocking]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Vitest Unit Testing

## When to use this skill

Use this skill when implementing unit tests with Vitest for TypeScript or JavaScript projects.

**Primary Use Cases:**
- Writing unit tests for pure functions and utilities
- Testing React/Vue components in isolation
- Setting up Vitest in a new project
- Migrating from Jest to Vitest
- Implementing test-driven development (TDD)

**Trigger Keywords:**
vitest, unit test, test suite, describe, it, expect, vi.mock, vi.fn, tdd, assertions

**Related Skills:**
- `vitest-integration-testing` - Multi-unit testing
- `msw-api-mocking` - HTTP request mocking
- `testing-library-patterns` - React component testing

**When NOT to use:**
- E2E browser testing (use `playwright-e2e-testing`)
- Visual regression testing
- Performance benchmarking

---

## Prerequisites

### Required Packages

```bash
npm install --save-dev vitest@^1.6.0
npm install --save-dev @vitest/coverage-v8@^1.6.0
```

### Setup

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
});
```

```json
// package.json scripts
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage"
  }
}
```

---

## Instructions

### Step 1: Write Basic Tests

```typescript
// src/utils/math.ts
export function add(a: number, b: number): number {
  return a + b;
}

export function divide(a: number, b: number): number {
  if (b === 0) throw new Error('Cannot divide by zero');
  return a / b;
}
```

```typescript
// src/utils/math.test.ts
import { describe, it, expect } from 'vitest';
import { add, divide } from './math';

describe('math utilities', () => {
  describe('add', () => {
    it('adds two positive numbers', () => {
      expect(add(2, 3)).toBe(5);
    });

    it('handles negative numbers', () => {
      expect(add(-1, -2)).toBe(-3);
    });
  });

  describe('divide', () => {
    it('divides correctly', () => {
      expect(divide(10, 2)).toBe(5);
    });

    it('throws on division by zero', () => {
      expect(() => divide(10, 0)).toThrow('Cannot divide by zero');
    });
  });
});
```

### Step 2: Mock Dependencies

```typescript
// src/services/userService.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getUserDisplayName } from './userService';
import * as userApi from '../api/userApi';

vi.mock('../api/userApi');

describe('userService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('formats display name correctly', async () => {
    vi.mocked(userApi.fetchUser).mockResolvedValue({
      id: '123',
      name: 'John Doe',
      email: 'john@example.com',
    });

    const result = await getUserDisplayName('123');

    expect(result).toBe('John Doe <john@example.com>');
    expect(userApi.fetchUser).toHaveBeenCalledWith('123');
  });
});
```

### Step 3: Use Spies

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processOrder } from './orderService';
import { logger } from '../utils/logger';

describe('orderService', () => {
  const infoSpy = vi.spyOn(logger, 'info');
  const errorSpy = vi.spyOn(logger, 'error');

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('logs info for valid order', () => {
    processOrder({ id: '1', items: ['a'], total: 100 });
    expect(infoSpy).toHaveBeenCalledWith('Processing order', { orderId: '1' });
  });

  it('logs error for invalid total', () => {
    processOrder({ id: '2', items: ['a'], total: -10 });
    expect(errorSpy).toHaveBeenCalled();
  });
});
```

### Step 4: Test Async Code

```typescript
describe('async operations', () => {
  it('resolves with data', async () => {
    const result = await fetchData('/api/users');
    expect(result).toEqual({ users: [] });
  });

  it('rejects with error', async () => {
    await expect(fetchInvalidData()).rejects.toThrow('Not found');
  });
});
```

### Step 5: Use Fake Timers

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { debounce } from './debounce';

describe('debounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('delays execution', () => {
    const fn = vi.fn();
    const debouncedFn = debounce(fn, 100);

    debouncedFn();
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
```

---

## Examples

### Example 1: Complete Test File

```typescript
// src/cart/cart.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { ShoppingCart } from './cart';

describe('ShoppingCart', () => {
  let cart: ShoppingCart;

  beforeEach(() => {
    cart = new ShoppingCart();
  });

  it('starts empty', () => {
    expect(cart.items).toHaveLength(0);
    expect(cart.total).toBe(0);
  });

  it('adds items', () => {
    cart.add({ id: '1', name: 'Widget', price: 10, quantity: 2 });
    expect(cart.items).toHaveLength(1);
    expect(cart.total).toBe(20);
  });

  it('removes items', () => {
    cart.add({ id: '1', name: 'Widget', price: 10, quantity: 1 });
    cart.remove('1');
    expect(cart.items).toHaveLength(0);
  });

  it('applies discount', () => {
    cart.add({ id: '1', name: 'Widget', price: 100, quantity: 1 });
    cart.applyDiscount(0.1);
    expect(cart.total).toBe(90);
  });
});
```

### Example 2: Mock Implementation

```typescript
vi.mock('./database', () => ({
  query: vi.fn().mockResolvedValue([{ id: 1, name: 'Test' }]),
  connect: vi.fn().mockResolvedValue(true),
  disconnect: vi.fn(),
}));
```

---

## Edge Cases

### Case 1: Testing Errors

```typescript
// Sync errors
expect(() => throwingFn()).toThrow('error message');
expect(() => throwingFn()).toThrowError(CustomError);

// Async errors
await expect(asyncThrowingFn()).rejects.toThrow('error');
```

### Case 2: Flaky Timer Tests

```typescript
// Always clean up timers
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
```

---

## Troubleshooting

### Issue: vi.mock not working

**Solution:** Ensure mock is declared before imports or use hoisting:
```typescript
vi.mock('../api'); // Hoisted automatically
```

### Issue: TypeScript errors for globals

**Solution:** Add to tsconfig.json:
```json
{
  "compilerOptions": {
    "types": ["vitest/globals"]
  }
}
```

### Issue: Tests not found

**Solution:** Check include pattern in vitest.config.ts matches file naming.

---

## Best Practices

1. **Follow AAA Pattern**: Arrange, Act, Assert for clear test structure
2. **Use Descriptive Names**: `it('returns user when valid ID provided')`
3. **Keep Tests Independent**: Fresh state in beforeEach
4. **Mock External Dependencies**: Isolate units from I/O
5. **Run Coverage Reports**: Target 80%+ statement coverage

---

## Success Criteria

- [ ] All tests pass with `npx vitest run`
- [ ] Mocks properly isolate units
- [ ] Coverage above 80%
- [ ] No flaky tests
- [ ] Tests run under 10 seconds

---

## References

- [Vitest Documentation](https://vitest.dev/)
- [Vitest API Reference](https://vitest.dev/api/)
- [Vitest Mocking Guide](https://vitest.dev/guide/mocking.html)
