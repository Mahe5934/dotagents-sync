---
name: sentry-performance-monitoring
description: Implement Sentry performance monitoring for tracing transactions, spans, and measuring application performance. Covers custom instrumentation, web vitals, and performance issue detection. Use when adding APM capabilities to track latency and bottlenecks.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Sentry SDK 8+ with tracing.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: observability
  runtime: nodejs
  platform: multi
  tags: [sentry, performance, tracing, apm, monitoring, web-vitals]
allowed-tools: Bash(npm:*) Read Write
---

# Sentry Performance Monitoring

## When to use this skill

Use this skill to implement Sentry performance monitoring for application tracing.

**Primary Use Cases:**
- Tracking request latency and bottlenecks
- Measuring database query performance
- Monitoring Web Vitals in frontend applications
- Distributed tracing across services

**Trigger Keywords:**
Sentry performance, APM, tracing, transactions, spans, Web Vitals, latency monitoring

**Related Skills:**
- `sentry-error-tracking` - Error monitoring integration
- `distributed-tracing` - OpenTelemetry tracing

---

## Prerequisites

```bash
npm install @sentry/node@^8.0.0 @sentry/profiling-node@^8.0.0
```

---

## Instructions

### Step 1: Enable Performance Monitoring

```typescript
import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  integrations: [nodeProfilingIntegration()],
  tracesSampleRate: 1.0,
  profilesSampleRate: 1.0,
});
```

### Step 2: Custom Transactions

```typescript
async function processOrder(orderId: string) {
  return Sentry.startSpan(
    { name: 'process-order', op: 'task' },
    async (span) => {
      span.setAttributes({ orderId });

      await Sentry.startSpan(
        { name: 'validate-order', op: 'validation' },
        async () => validateOrder(orderId)
      );

      await Sentry.startSpan(
        { name: 'charge-payment', op: 'payment' },
        async () => chargePayment(orderId)
      );

      return { success: true };
    }
  );
}
```

### Step 3: Database Query Tracing

```typescript
async function getUsers() {
  return Sentry.startSpan(
    { name: 'SELECT * FROM users', op: 'db.query' },
    async (span) => {
      span.setAttributes({ 'db.system': 'postgresql' });
      const result = await db.query('SELECT * FROM users');
      span.setAttributes({ 'db.rows_affected': result.length });
      return result;
    }
  );
}
```

---

## Examples

### Example 1: API Endpoint Tracing

```typescript
app.get('/api/orders/:id', async (req, res) => {
  return Sentry.startSpan(
    { name: 'GET /api/orders/:id', op: 'http.server' },
    async () => {
      const order = await fetchOrder(req.params.id);
      const enriched = await enrichOrderData(order);
      res.json(enriched);
    }
  );
});
```

### Example 2: React Web Vitals

```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  integrations: [
    Sentry.browserTracingIntegration(),
  ],
  tracesSampleRate: 1.0,
});
```

---

## Best Practices

1. **Sample in Production**: Use 0.1-0.2 sample rate for high traffic
2. **Name Transactions Consistently**: Use route patterns, not IDs
3. **Add Custom Spans**: Instrument slow operations

---

## Success Criteria

- [ ] Transactions visible in Sentry Performance
- [ ] Custom spans show in waterfall
- [ ] Sample rates prevent quota exhaustion
- [ ] Slow operations identified

---

## References

- [Sentry Performance Monitoring](https://docs.sentry.io/product/performance/)
- [Custom Instrumentation](https://docs.sentry.io/platforms/javascript/guides/node/tracing/instrumentation/custom-instrumentation/)
