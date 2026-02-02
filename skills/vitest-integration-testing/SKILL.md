---
name: vitest-integration-testing
description: Implement integration testing with Vitest for testing multiple components and modules working together. Covers database integration, API testing, service interactions, and test isolation. Use when validating component interactions, testing API endpoints, or verifying system integration.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Vitest 1.x+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: vitest
  category: testing
  runtime: nodejs
  platform: multi
  tags: [vitest, integration-testing, api-testing, database-testing]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Vitest Integration Testing

## When to use this skill

Use this skill when testing multiple units working together or validating system integrations.

**Primary Use Cases:**
- Testing API endpoints with real handlers
- Database integration testing
- Service-to-service communication tests
- Full request/response cycle validation
- Repository and service layer testing

**Trigger Keywords:**
integration test, API test, database test, supertest, test containers, service testing

**Related Skills:**
- `vitest-unit-testing` - Isolated unit tests
- `msw-api-mocking` - HTTP mocking for external APIs
- `e2e-ci-integration` - Full E2E in pipelines

**When NOT to use:**
- Isolated function testing (use unit tests)
- Full browser E2E (use Playwright)
- External third-party API testing

---

## Prerequisites

```bash
npm install --save-dev vitest@^1.6.0
npm install --save-dev supertest@^6.3.0 @types/supertest
npm install --save-dev testcontainers@^10.0.0  # For Docker-based testing
```

---

## Instructions

### Step 1: Configure Test Environment

```typescript
// vitest.config.integration.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.integration.test.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    setupFiles: ['./src/test/setup.integration.ts'],
  },
});
```

### Step 2: Test API Endpoints

```typescript
// src/api/users.integration.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { db } from '../db';

describe('Users API Integration', () => {
  beforeAll(async () => {
    await db.migrate.latest();
    await db.seed.run();
  });

  afterAll(async () => {
    await db.destroy();
  });

  describe('GET /api/users', () => {
    it('returns list of users', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('users');
      expect(Array.isArray(response.body.users)).toBe(true);
    });
  });

  describe('POST /api/users', () => {
    it('creates a new user', async () => {
      const newUser = {
        name: 'Test User',
        email: 'test@example.com',
      };

      const response = await request(app)
        .post('/api/users')
        .send(newUser)
        .expect(201);

      expect(response.body.user).toMatchObject(newUser);
      expect(response.body.user.id).toBeDefined();
    });

    it('validates required fields', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({})
        .expect(400);

      expect(response.body.errors).toBeDefined();
    });
  });
});
```

### Step 3: Database Integration Testing

```typescript
// src/repositories/userRepository.integration.test.ts
import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { UserRepository } from './userRepository';
import { testDb, resetDatabase } from '../test/testDb';

describe('UserRepository Integration', () => {
  const repository = new UserRepository(testDb);

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await testDb.destroy();
  });

  it('creates and retrieves user', async () => {
    const created = await repository.create({
      name: 'John Doe',
      email: 'john@example.com',
    });

    const retrieved = await repository.findById(created.id);

    expect(retrieved).toEqual(created);
  });

  it('updates user correctly', async () => {
    const user = await repository.create({
      name: 'Original Name',
      email: 'user@example.com',
    });

    await repository.update(user.id, { name: 'Updated Name' });

    const updated = await repository.findById(user.id);
    expect(updated?.name).toBe('Updated Name');
  });

  it('handles concurrent operations', async () => {
    const users = await Promise.all([
      repository.create({ name: 'User 1', email: 'user1@example.com' }),
      repository.create({ name: 'User 2', email: 'user2@example.com' }),
      repository.create({ name: 'User 3', email: 'user3@example.com' }),
    ]);

    expect(users).toHaveLength(3);
    const allUsers = await repository.findAll();
    expect(allUsers).toHaveLength(3);
  });
});
```

### Step 4: Use TestContainers for Docker

```typescript
// src/test/postgres.container.ts
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

let container: StartedPostgreSqlContainer;
let pool: Pool;

export async function startPostgresContainer() {
  container = await new PostgreSqlContainer('postgres:16')
    .withDatabase('testdb')
    .withUsername('test')
    .withPassword('test')
    .start();

  pool = new Pool({
    connectionString: container.getConnectionUri(),
  });

  return drizzle(pool);
}

export async function stopPostgresContainer() {
  await pool.end();
  await container.stop();
}
```

```typescript
// usage in tests
import { describe, beforeAll, afterAll } from 'vitest';
import { startPostgresContainer, stopPostgresContainer } from './postgres.container';

describe('Database Tests', () => {
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    db = await startPostgresContainer();
    // Run migrations
  }, 60000);

  afterAll(async () => {
    await stopPostgresContainer();
  });

  // ...tests
});
```

---

## Examples

### Example 1: Service Layer Integration

```typescript
import { describe, it, expect, vi } from 'vitest';
import { OrderService } from './orderService';
import { PaymentGateway } from './paymentGateway';
import { InventoryService } from './inventoryService';

describe('OrderService Integration', () => {
  it('processes order with real services', async () => {
    const orderService = new OrderService(
      new PaymentGateway({ testMode: true }),
      new InventoryService(testDb)
    );

    const order = await orderService.createOrder({
      items: [{ productId: 'prod-1', quantity: 2 }],
      customerId: 'cust-1',
    });

    expect(order.status).toBe('confirmed');
    expect(order.paymentStatus).toBe('captured');
  });
});
```

### Example 2: Transaction Rollback Testing

```typescript
it('rolls back on payment failure', async () => {
  const initialInventory = await inventoryService.getStock('prod-1');

  await expect(
    orderService.createOrder({
      items: [{ productId: 'prod-1', quantity: 1 }],
      customerId: 'cust-invalid-payment',
    })
  ).rejects.toThrow('Payment failed');

  const finalInventory = await inventoryService.getStock('prod-1');
  expect(finalInventory).toBe(initialInventory);
});
```

---

## Edge Cases

### Case 1: Test Isolation

```typescript
// Use transactions for isolation
beforeEach(async () => {
  await db.raw('BEGIN');
});

afterEach(async () => {
  await db.raw('ROLLBACK');
});
```

### Case 2: Timeout Handling

```typescript
it('handles slow operations', async () => {
  vi.setConfig({ testTimeout: 60000 });
  // Long-running test
}, 60000);
```

---

## Troubleshooting

### Issue: Database connection leaks

**Solution:** Always close connections in afterAll:
```typescript
afterAll(async () => {
  await db.destroy();
  await pool.end();
});
```

### Issue: Tests interfering with each other

**Solution:** Use single-fork pool and reset state:
```typescript
pool: 'forks',
poolOptions: { forks: { singleFork: true } }
```

---

## Best Practices

1. **Isolate test databases**: Use separate DB for tests
2. **Reset state between tests**: Clean tables in beforeEach
3. **Use transactions**: Rollback instead of delete for speed
4. **Set appropriate timeouts**: Integration tests are slower
5. **Run in CI serially**: Avoid resource contention

---

## Success Criteria

- [ ] Integration tests pass independently
- [ ] Database state resets between tests
- [ ] No connection leaks
- [ ] Tests complete within timeout
- [ ] CI pipeline passes

---

## References

- [Vitest Documentation](https://vitest.dev/)
- [Supertest](https://github.com/ladjs/supertest)
- [Testcontainers](https://testcontainers.com/guides/getting-started-with-testcontainers-for-nodejs/)
