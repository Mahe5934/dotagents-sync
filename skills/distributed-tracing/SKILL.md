---
name: distributed-tracing
description: Implement distributed tracing with OpenTelemetry for microservices observability. Covers trace propagation, span creation, context management, and integration with tracing backends. Use when debugging distributed systems or tracking requests across services.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+ and OpenTelemetry SDK.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: opentelemetry
  category: observability
  runtime: nodejs
  platform: multi
  tags: [opentelemetry, tracing, distributed-tracing, observability, jaeger, tempo]
allowed-tools: Bash(npm:*) Read Write
---

# Distributed Tracing

## When to use this skill

Use this skill for distributed tracing across microservices with OpenTelemetry.

**Primary Use Cases:**
- Tracing requests across multiple services
- Debugging latency in distributed systems
- Visualizing service dependencies
- Root cause analysis for errors

**Trigger Keywords:**
OpenTelemetry, distributed tracing, traces, spans, Jaeger, Tempo, context propagation

**Related Skills:**
- `prometheus-metrics-collection` - Correlate traces with metrics
- `pino-structured-logging` - Correlate traces with logs

---

## Prerequisites

```bash
npm install @opentelemetry/sdk-node@^0.49.0 \
  @opentelemetry/auto-instrumentations-node@^0.43.0 \
  @opentelemetry/exporter-trace-otlp-http@^0.49.0
```

---

## Instructions

### Step 1: Initialize OpenTelemetry

```typescript
// tracing.ts - Must be imported first
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { SEMRESATTRS_SERVICE_NAME } from '@opentelemetry/semantic-conventions';

const sdk = new NodeSDK({
  resource: new Resource({
    [SEMRESATTRS_SERVICE_NAME]: process.env.SERVICE_NAME || 'my-service',
  }),
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces',
  }),
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

process.on('SIGTERM', () => sdk.shutdown());
```

### Step 2: Manual Span Creation

```typescript
import { trace, SpanStatusCode } from '@opentelemetry/api';

const tracer = trace.getTracer('my-service');

async function processOrder(orderId: string) {
  return tracer.startActiveSpan('process-order', async (span) => {
    span.setAttribute('order.id', orderId);
    
    try {
      await validateOrder(orderId);
      span.addEvent('order.validated');
      
      await chargePayment(orderId);
      span.addEvent('payment.charged');
      
      return { success: true };
    } catch (error) {
      span.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
      throw error;
    } finally {
      span.end();
    }
  });
}
```

### Step 3: Cross-Service Propagation

```typescript
import { context, propagation, trace } from '@opentelemetry/api';

// Inject trace context when making HTTP calls
async function callDownstreamService(data: any) {
  const headers: Record<string, string> = {};
  propagation.inject(context.active(), headers);
  
  return fetch('http://other-service/api/data', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers, // Includes traceparent, tracestate
    },
    body: JSON.stringify(data),
  });
}
```

---

## Examples

### Example 1: Express with Auto-Instrumentation

```typescript
// Import tracing FIRST
import './tracing';
import express from 'express';

const app = express();

app.get('/api/orders/:id', async (req, res) => {
  // Spans automatically created by instrumentation
  const order = await getOrder(req.params.id);
  res.json(order);
});

app.listen(3000);
```

### Example 2: Nested Spans

```typescript
async function handleOrder(orderId: string) {
  return tracer.startActiveSpan('handle-order', async (parentSpan) => {
    parentSpan.setAttribute('order.id', orderId);
    
    await tracer.startActiveSpan('db.query', async (dbSpan) => {
      dbSpan.setAttribute('db.system', 'postgresql');
      const result = await db.query('SELECT * FROM orders WHERE id = $1', [orderId]);
      dbSpan.end();
      return result;
    });
    
    parentSpan.end();
  });
}
```

---

## Best Practices

1. **Use Auto-Instrumentation**: Reduce manual work
2. **Add Semantic Attributes**: Follow OpenTelemetry semantic conventions
3. **Sample in Production**: Use head or tail sampling for high-volume services

---

## Success Criteria

- [ ] Traces visible in Jaeger/Tempo
- [ ] Service map shows connections
- [ ] Cross-service trace propagation works
- [ ] Custom spans have attributes

---

## References

- [OpenTelemetry Node.js](https://opentelemetry.io/docs/languages/js/)
- [Semantic Conventions](https://opentelemetry.io/docs/specs/semconv/)
