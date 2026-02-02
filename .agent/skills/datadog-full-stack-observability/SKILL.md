---
name: datadog-full-stack-observability
description: Implement Datadog for full-stack observability including APM, logs, metrics, and infrastructure monitoring. Covers agent setup, custom metrics, trace correlation, and dashboard creation. Use when implementing comprehensive observability with Datadog.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Datadog account and agent.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: datadog
  category: observability
  runtime: nodejs
  platform: multi
  tags: [datadog, apm, monitoring, observability, metrics, tracing, logs]
allowed-tools: Bash(npm:*) Read Write
---

# Datadog Full-Stack Observability

## When to use this skill

Use this skill to implement Datadog for comprehensive application monitoring.

**Primary Use Cases:**
- Unified APM, logs, and metrics in one platform
- Distributed tracing across microservices
- Infrastructure monitoring with container support
- Custom business metrics and dashboards

**Trigger Keywords:**
Datadog, APM, dd-trace, full-stack observability, monitoring, infrastructure

**Related Skills:**
- `prometheus-metrics-collection` - Alternative metrics solution
- `distributed-tracing` - OpenTelemetry alternative

---

## Prerequisites

```bash
# Install Datadog tracer
npm install dd-trace@^5.0.0

# Set environment variables
export DD_API_KEY=your-api-key
export DD_SITE=datadoghq.com
export DD_ENV=production
export DD_SERVICE=my-app
export DD_VERSION=1.0.0
```

---

## Instructions

### Step 1: Initialize dd-trace

```typescript
// Must be first import
import tracer from 'dd-trace';

tracer.init({
  service: process.env.DD_SERVICE,
  env: process.env.DD_ENV,
  version: process.env.DD_VERSION,
  runtimeMetrics: true,
  logInjection: true,
});
```

### Step 2: Custom Spans

```typescript
import tracer from 'dd-trace';

async function processOrder(orderId: string) {
  const span = tracer.startSpan('process.order', {
    tags: { 'order.id': orderId },
  });

  try {
    await validateOrder(orderId);
    span.setTag('order.status', 'validated');
    return { success: true };
  } catch (error) {
    span.setTag('error', true);
    throw error;
  } finally {
    span.finish();
  }
}
```

### Step 3: Custom Metrics

```typescript
import { StatsD } from 'hot-shots';

const dogstatsd = new StatsD({
  host: 'localhost',
  port: 8125,
  prefix: 'myapp.',
});

// Increment counter
dogstatsd.increment('orders.created', 1, { region: 'us-east' });

// Record histogram
dogstatsd.histogram('order.processing_time', 150, { type: 'standard' });

// Set gauge
dogstatsd.gauge('active.connections', 42);
```

---

## Examples

### Example 1: Express with Datadog

```typescript
import 'dd-trace/init'; // Must be first
import express from 'express';

const app = express();

app.get('/api/users', async (req, res) => {
  // Automatically traced
  const users = await db.users.findAll();
  res.json(users);
});

app.listen(3000);
```

### Example 2: Log Correlation

```typescript
import tracer from 'dd-trace';
import pino from 'pino';

const logger = pino({
  mixin: () => {
    const span = tracer.scope().active();
    return span ? {
      dd: {
        trace_id: span.context().toTraceId(),
        span_id: span.context().toSpanId(),
      }
    } : {};
  },
});
```

---

## Best Practices

1. **Unified Tagging**: Use DD_ENV, DD_SERVICE, DD_VERSION
2. **Log Correlation**: Enable logInjection for trace-log linking
3. **Sample Appropriately**: Use APM sampling for high-volume services

---

## Success Criteria

- [ ] Traces visible in Datadog APM
- [ ] Logs correlated with traces
- [ ] Custom metrics in dashboards
- [ ] Service map shows dependencies

---

## References

- [Datadog Node.js APM](https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/nodejs/)
- [DogStatsD Documentation](https://docs.datadoghq.com/developers/dogstatsd/)
