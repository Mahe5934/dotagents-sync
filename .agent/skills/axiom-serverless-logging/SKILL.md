---
name: axiom-serverless-logging
description: Implement Axiom for serverless-native logging and analytics. Covers SDK integration, structured logging, querying, and cost-effective log management. Use when logging in serverless or edge environments.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Axiom account.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: axiom
  category: observability
  runtime: multi
  platform: multi
  tags: [axiom, logging, serverless, analytics, observability]
allowed-tools: Bash(npm:*) Read Write
---

# Axiom Serverless Logging

## When to use this skill

Use this skill when implementing logging for serverless or edge applications with Axiom.

**Primary Use Cases:**
- Logging in Vercel Edge Functions and Cloudflare Workers
- Cost-effective log aggregation for high-volume applications
- Real-time log analytics and searches
- Structured logging with JSON support

**Trigger Keywords:**
Axiom, serverless logging, edge logging, log analytics, Vercel logging

---

## Prerequisites

```bash
npm install @axiomhq/js@^1.0.0

export AXIOM_TOKEN=your-api-token
export AXIOM_DATASET=your-dataset
```

---

## Instructions

### Step 1: Initialize Axiom Client

```typescript
import { Axiom } from '@axiomhq/js';

const axiom = new Axiom({
  token: process.env.AXIOM_TOKEN,
  orgId: process.env.AXIOM_ORG_ID,
});

export async function log(level: string, message: string, data?: object) {
  await axiom.ingest(process.env.AXIOM_DATASET!, [{
    _time: new Date().toISOString(),
    level,
    message,
    ...data,
  }]);
}
```

### Step 2: Vercel Integration

```typescript
// next.config.js
import { withAxiom } from 'next-axiom';

export default withAxiom({
  // Next.js config
});

// In API routes
import { log } from 'next-axiom';

export default async function handler(req, res) {
  log.info('Request received', { path: req.url });
  res.json({ ok: true });
}
```

---

## Examples

### Example 1: Edge Function Logging

```typescript
import { Axiom } from '@axiomhq/js';

export default async function handler(request: Request) {
  const axiom = new Axiom({ token: process.env.AXIOM_TOKEN });
  
  try {
    const result = await processRequest(request);
    await axiom.ingest('logs', [{
      level: 'info',
      message: 'Request processed',
      status: 200,
    }]);
    return new Response(JSON.stringify(result));
  } catch (error) {
    await axiom.ingest('logs', [{
      level: 'error',
      message: error.message,
      stack: error.stack,
    }]);
    return new Response('Error', { status: 500 });
  }
}
```

---

## Best Practices

1. **Use Flush**: Call axiom.flush() before function terminates
2. **Batch Logs**: Buffer logs and ingest in batches
3. **Structured Data**: Always use JSON structured logging

---

## Success Criteria

- [ ] Logs appear in Axiom dashboard
- [ ] Structured fields queryable
- [ ] Edge function logs captured

---

## References

- [Axiom Documentation](https://axiom.co/docs)
- [Next-Axiom Integration](https://github.com/axiomhq/next-axiom)
