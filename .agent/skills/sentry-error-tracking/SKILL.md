---
name: sentry-error-tracking
description: Implement Sentry for error tracking and performance monitoring in Node.js and React applications. Covers SDK setup, error capturing, breadcrumbs, and release tracking. Use when adding production error monitoring or debugging issues in deployed applications.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+ and Sentry account.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: observability
  runtime: nodejs
  platform: multi
  tags: [sentry, error-tracking, monitoring, observability, debugging, apm]
allowed-tools: Bash(npm:*) Read Write
---

# Sentry Error Tracking

## When to use this skill

Use this skill to implement Sentry for error tracking and performance monitoring.

**Primary Use Cases:**
- Adding production error monitoring to applications
- Tracking JavaScript exceptions with stack traces
- Monitoring backend API errors and crashes
- Implementing performance monitoring and tracing

**Trigger Keywords:**
Sentry, error tracking, exception monitoring, crash reporting, performance monitoring, APM

**Related Skills:**
- `prometheus-metrics-collection` - Metrics for alerting
- `distributed-tracing` - Correlate errors with traces
- `pino-structured-logging` - Combine with logs

---

## Prerequisites

### Required Packages

```bash
# Node.js backend
npm install @sentry/node@^8.0.0

# React frontend
npm install @sentry/react@^8.0.0

# Next.js
npm install @sentry/nextjs@^8.0.0
```

### Environment Variables

```bash
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
NODE_ENV=production
SENTRY_RELEASE=my-app@1.0.0
```

---

## Instructions

### Step 1: Initialize Sentry (Node.js)

```typescript
// sentry.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  release: process.env.SENTRY_RELEASE,
  tracesSampleRate: 1.0,
  profilesSampleRate: 0.1,
  integrations: [
    Sentry.httpIntegration(),
    Sentry.expressIntegration(),
  ],
});

export { Sentry };
```

### Step 2: Add Express Middleware

```typescript
// server.ts
import express from 'express';
import * as Sentry from '@sentry/node';

const app = express();

// Request handler must be first
Sentry.setupExpressErrorHandler(app);

app.get('/api/users', async (req, res) => {
  // Errors automatically captured
  const users = await getUsers();
  res.json(users);
});

// Error handler should be last
app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Internal error' });
});

app.listen(3000);
```

### Step 3: Manual Error Capture

```typescript
// Custom error handling
function processOrder(order: Order) {
  try {
    validateOrder(order);
  } catch (error) {
    Sentry.captureException(error, {
      tags: { orderId: order.id },
      extra: { orderData: order },
      level: 'error',
    });
    throw error;
  }
}

// Capture messages
Sentry.captureMessage('User exceeded rate limit', {
  level: 'warning',
  tags: { userId: '123' },
});
```

### Step 4: React Integration

```tsx
// main.tsx
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
});

// Error boundary
function App() {
  return (
    <Sentry.ErrorBoundary fallback={<ErrorPage />}>
      <Routes />
    </Sentry.ErrorBoundary>
  );
}
```

---

## Examples

### Example 1: Express API with Sentry

```typescript
import express from 'express';
import * as Sentry from '@sentry/node';

Sentry.init({ dsn: process.env.SENTRY_DSN });

const app = express();
Sentry.setupExpressErrorHandler(app);

app.get('/api/users/:id', async (req, res, next) => {
  try {
    const user = await db.users.findById(req.params.id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
});

app.listen(3000);
```

### Example 2: Performance Monitoring

```typescript
const transaction = Sentry.startTransaction({
  name: 'process-batch',
  op: 'task',
});

for (const item of items) {
  const span = transaction.startChild({
    op: 'process-item',
    description: `Processing ${item.id}`,
  });
  await processItem(item);
  span.finish();
}

transaction.finish();
```

---

## Edge Cases

### Case 1: Sensitive Data

**Handling:** Configure beforeSend to scrub PII:
```typescript
Sentry.init({
  beforeSend(event) {
    if (event.user) {
      delete event.user.email;
    }
    return event;
  },
});
```

### Case 2: High Volume Errors

**Resolution:** Use sample rates:
```typescript
Sentry.init({
  sampleRate: 0.1, // Only send 10% of errors
  tracesSampleRate: 0.01,
});
```

---

## Troubleshooting

### Issue: Events Not Appearing

**Solution:** Verify DSN and check network:
```typescript
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  debug: true, // Enable debug logging
});
```

### Issue: Missing Stack Traces

**Solution:** Upload source maps:
```bash
npx @sentry/cli sourcemaps upload --release 1.0.0 ./dist
```

---

## Best Practices

1. **Tag Important Context**: Add user, request, and business context
2. **Set Proper Sample Rates**: Balance cost with visibility
3. **Use Release Tracking**: Enable regression detection

---

## Success Criteria

- [ ] Errors appear in Sentry dashboard
- [ ] Stack traces include source maps
- [ ] User context attached to errors
- [ ] Sample rates configured appropriately

---

## References

- [Sentry Node.js SDK](https://docs.sentry.io/platforms/javascript/guides/node/)
- [Sentry React SDK](https://docs.sentry.io/platforms/javascript/guides/react/)
