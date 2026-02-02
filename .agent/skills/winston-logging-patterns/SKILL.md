---
name: winston-logging-patterns
description: Implement Winston for flexible logging in Node.js applications. Covers transports, formatters, log levels, and production patterns. Use when needing customizable logging with multiple output destinations.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+ and Winston 3+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: winston
  category: observability
  runtime: nodejs
  platform: multi
  tags: [winston, logging, nodejs, transports, log-management]
allowed-tools: Bash(npm:*) Read Write
---

# Winston Logging Patterns

## When to use this skill

Use Winston when you need flexible, configurable logging with multiple transports.

**Primary Use Cases:**
- Logging to multiple destinations (console, file, cloud)
- Custom log formatting and colorization
- Log rotation and file management
- Transport-based log routing

**Trigger Keywords:**
Winston, logging, Node.js logger, transports, log rotation, flexible logging

---

## Prerequisites

```bash
npm install winston@^3.11.0 winston-daily-rotate-file@^5.0.0
```

---

## Instructions

### Step 1: Configure Winston Logger

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'my-app' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
    }),
  ],
});

export { logger };
```

### Step 2: Log Rotation

```typescript
import DailyRotateFile from 'winston-daily-rotate-file';

const rotateTransport = new DailyRotateFile({
  filename: 'logs/app-%DATE%.log',
  datePattern: 'YYYY-MM-DD',
  maxSize: '20m',
  maxFiles: '14d',
  zippedArchive: true,
});

logger.add(rotateTransport);
```

### Step 3: Child Loggers

```typescript
function handleRequest(requestId: string) {
  const reqLogger = logger.child({ requestId });
  reqLogger.info('Processing request');
}
```

---

## Examples

### Example 1: Production Configuration

```typescript
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
  ],
  exceptionHandlers: [
    new winston.transports.File({ filename: 'logs/exceptions.log' }),
  ],
  rejectionHandlers: [
    new winston.transports.File({ filename: 'logs/rejections.log' }),
  ],
});
```

---

## Best Practices

1. **Use Log Levels**: Configure appropriate levels for environments
2. **Structure Logs**: Use JSON format for aggregation
3. **Rotate Files**: Prevent disk exhaustion with rotation

---

## Success Criteria

- [ ] Logs output to configured transports
- [ ] Log rotation working correctly
- [ ] Child loggers maintain context

---

## References

- [Winston Documentation](https://github.com/winstonjs/winston)
