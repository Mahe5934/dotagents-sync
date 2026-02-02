---
name: runtime-selection
description: Decision matrix for selecting JavaScript/TypeScript runtimes (Node.js, Bun, Deno). Use when choosing the optimal runtime for your project.
license: Apache-2.0
compatibility: All JavaScript runtimes
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [runtime, decision, nodejs, bun, deno, javascript]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Runtime Selection

## When to use this skill

Use this skill when starting a new project and need to choose between Node.js, Bun, or Deno as your JavaScript runtime.

**Primary Use Cases:**
- New project runtime selection
- Evaluating runtime migration
- Understanding runtime trade-offs

**Trigger Keywords:**
runtime selection, Node.js vs Bun, Bun vs Deno, which runtime, JavaScript runtime, best runtime

## Runtime Overview

### Node.js
**Best for**: Maximum compatibility, enterprise production

- Largest ecosystem (npm)
- Most battle-tested
- Best documentation
- Widest library support

### Bun
**Best for**: Maximum performance, modern DX

- 3-4x faster than Node.js
- Built-in bundler, test runner
- Native TypeScript support
- SQLite, password hashing built-in

### Deno
**Best for**: Security-first, web standards

- Secure by default (permissions)
- Web-standard APIs
- Built-in TypeScript
- URL imports

## Decision Matrix

| Factor | Node.js | Bun | Deno |
|--------|---------|-----|------|
| Performance | 3 | 5 | 4 |
| Ecosystem | 5 | 4 | 3 |
| TypeScript | 3 | 5 | 5 |
| Security | 3 | 3 | 5 |
| Stability | 5 | 3 | 4 |
| Tooling | 3 | 5 | 4 |
| Web Standards | 3 | 4 | 5 |
| Enterprise | 5 | 2 | 3 |

**Scale: 1-5 (5 = best)**

## Instructions

### Step 1: Assess Requirements

1. **Performance needs**: How critical is raw speed?
2. **Compatibility**: Need all npm packages?
3. **Security model**: Need fine-grained permissions?
4. **TypeScript**: Built-in or transpile acceptable?
5. **Team familiarity**: What does team know?
6. **Enterprise requirements**: Stability guarantees?

### Step 2: Decision Tree

```
Is maximum npm compatibility critical?
├── YES → Node.js
└── NO → Continue

Is security-first (permissions model) required?
├── YES → Deno
└── NO → Continue

Is maximum performance the top priority?
├── YES → Bun
└── NO → Continue

Is this an enterprise production system?
├── YES → Node.js (most stable)
└── NO → Bun or Deno (modern features)
```

### Step 3: Compatibility Check

Before choosing Bun or Deno, verify:

```bash
# Check if your dependencies work with Bun
bun install
bun test

# Check Deno compatibility
deno check
```

## Runtime Comparison

### Package Management

```bash
# Node.js
npm install express
npm run dev

# Bun
bun install express
bun run dev

# Deno
# URL imports, no install needed
deno run --allow-net server.ts
```

### TypeScript Support

```typescript
// Node.js: Requires transpilation
// tsc or ts-node or tsx

// Bun: Native
bun run script.ts

// Deno: Native
deno run script.ts
```

### HTTP Server

```typescript
// Node.js
import { createServer } from 'http';
createServer((req, res) => res.end('Hello')).listen(3000);

// Bun
Bun.serve({ port: 3000, fetch: () => new Response('Hello') });

// Deno
Deno.serve({ port: 3000 }, () => new Response('Hello'));
```

## Examples

### Example 1: High-Performance API

**Recommendation**: **Bun**

```typescript
// Bun native HTTP (fastest)
Bun.serve({
  port: 3000,
  fetch(req) {
    return Response.json({ message: 'Fast!' });
  }
});
```

### Example 2: Enterprise Application

**Recommendation**: **Node.js**

- Maximum ecosystem compatibility
- Long-term support versions
- Enterprise support available
- Proven at scale

### Example 3: Security-Critical Application

**Recommendation**: **Deno**

```typescript
// Explicit permissions required
deno run --allow-net --allow-read=./data server.ts
```

### Example 4: Modern CLI Tool

**Recommendation**: **Bun**

- Fast startup
- Built-in bundler
- Native TypeScript
- Easy distribution

## Migration Guides

### Node.js to Bun

```bash
# Most Node.js code works directly
bun run src/index.ts  # Native TS!

# Replace package.json scripts
"scripts": {
  "start": "bun run src/index.ts",
  "test": "bun test"
}
```

### Node.js to Deno

```typescript
// Update imports
// Node.js
import fs from 'fs';

// Deno
import { readFile } from 'node:fs/promises';
// or use Deno native
const data = await Deno.readFile('./file.txt');
```

## Best Practices

1. **Try first** - Test with your actual dependencies
2. **Check benchmarks** - Use your workload, not generic
3. **Consider team** - Training cost matters
4. **Plan fallback** - Can you fall back to Node if needed?
5. **Evaluate tooling** - CI/CD, debugging, profiling support

## Success Criteria

- [ ] Requirements documented
- [ ] Compatibility verified
- [ ] Benchmark with real workload
- [ ] Team buy-in achieved
- [ ] Fallback plan in place

## References

- [Node.js vs Bun Benchmark](https://bun.sh/docs/runtime/nodejs-apis)
- [Deno Manual](https://deno.land/manual)
- [Runtime Comparison](https://snyk.io/blog/javascript-runtime-compare-node-deno-bun/)
