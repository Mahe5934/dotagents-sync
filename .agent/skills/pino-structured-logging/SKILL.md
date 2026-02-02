---
name: pino-structured-logging
description: Implement Pino for high-performance structured logging in Node.js applications. Covers configuration, log levels, transports, and production patterns. Use when building Node.js applications requiring fast, structured logging.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+ and Pino 8+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: pino
  category: observability
  runtime: nodejs
  platform: multi
  tags: [pino, logging, structured-logging, nodejs, json-logging]
allowed-tools: Bash(npm:*) Read Write
---

# Pino Structured Logging

## When to use this skill

Use this skill for high-performance structured logging in Node.js applications.

**Primary Use Cases:**
- JSON structured logging for log aggregation
- High-throughput logging with minimal overhead
- Request logging in Express/Fastify APIs
- Child logger patterns for request context

**Trigger Keywords:**
Pino, structured logging, JSON logging, Node.js logging, fast logging

**Related Skills:**
- `fastify-api-design` - Native Pino integration
- `distributed-tracing` - Log-trace correlation

---

## Prerequisites

```bash
npm install pino@^8.19.0 pino-pretty@^10.3.0 pino-http@^9.0.0
```

---

## Instructions

### Step 1: Configure Pino Logger

```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => ({ level: label }),
    bindings: (bindings) => ({
      pid: bindings.pid,
      host: bindings.hostname,
      service: process.env.SERVICE_NAME,
    }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: ['password', 'token', 'authorization'],
});

export { logger };
```

### Step 2: Request Logging with pino-http

```typescript
import express from 'express';
import pinoHttp from 'pino-http';
import { logger } from './logger';

const app = express();

app.use(pinoHttp({
  logger,
  genReqId: (req) => req.headers['x-request-id'] || crypto.randomUUID(),
  customProps: (req) => ({
    userId: req.user?.id,
  }),
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      query: req.query,
    }),
    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },
}));

app.get('/api/users', (req, res) => {
  req.log.info('Fetching users');
  res.json([]);
});
```

### Step 3: Child Loggers

```typescript
function processOrder(orderId: string) {
  const orderLogger = logger.child({ orderId });
  
  orderLogger.info('Processing started');
  orderLogger.debug({ step: 'validation' }, 'Validating order');
  orderLogger.info('Processing complete');
}
```

---

## Examples

### Example 1: Production Configuration

```typescript
const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transport: process.env.NODE_ENV !== 'production' 
    ? { target: 'pino-pretty' }
    : undefined,
});
```

### Example 2: Error Logging

```typescript
try {
  await riskyOperation();
} catch (error) {
  logger.error({
    err: error,
    context: { userId, operation: 'risky' },
  }, 'Operation failed');
}
```

---

## Best Practices

1. **Use Child Loggers**: Context-rich logging without repetition
2. **Redact Sensitive Data**: Configure redact for PII
3. **Async Transports in Production**: Avoid blocking event loop

---

## Success Criteria

- [ ] Logs output as valid JSON
- [ ] Request ID correlation works
- [ ] Sensitive data redacted

---

## References

- [Pino Documentation](https://getpino.io/)
- [pino-http](https://github.com/pinojs/pino-http)
