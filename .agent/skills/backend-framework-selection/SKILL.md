---
name: backend-framework-selection
description: Decision matrix for selecting the right backend framework (Fastify, Express, Hono, etc.). Use when starting a new backend project and need to choose the best framework.
license: Apache-2.0
compatibility: Node.js 18+, Bun, Deno
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [framework, decision, fastify, express, hono, backend]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Backend Framework Selection

## When to use this skill

Use this skill when starting a new backend project and need to choose between different Node.js/JavaScript frameworks.

**Primary Use Cases:**
- Starting a new API project
- Migrating from one framework to another
- Evaluating framework fit for requirements

**Trigger Keywords:**
framework selection, which framework, Fastify vs Express, Hono vs Express, best backend framework, choose framework

## Framework Overview

### Express
**Best for**: Maximum library compatibility, familiar patterns
- Largest ecosystem
- Most learning resources
- Simple middleware pattern
- Lower performance than alternatives

### Fastify
**Best for**: High performance with strong typing
- 2-3x faster than Express
- Built-in schema validation
- Plugin architecture
- TypeScript-first

### Hono
**Best for**: Edge runtimes ands multi-platform
- Works on Workers, Deno, Bun, Node
- Minimal bundle size (~20KB)
- Express-like API
- Built-in middleware

### Koa
**Best for**: Minimal framework, async-first
- No built-in routing
- Clean async/await with context
- Express successor by same team

## Decision Matrix

| Requirement | Express | Fastify | Hono | Koa |
|------------|---------|---------|------|-----|
| Performance | 2 | 5 | 5 | 3 |
| Ecosystem | 5 | 4 | 3 | 3 |
| TypeScript | 3 | 5 | 5 | 3 |
| Learning Curve | 5 | 3 | 4 | 4 |
| Edge Deployment | 1 | 2 | 5 | 1 |
| Bundle Size | 2 | 2 | 5 | 3 |
| Validation Built-in | 1 | 5 | 3 | 1 |
| Enterprise Use | 5 | 4 | 2 | 3 |

**Scale: 1-5 (5 = best)**

## Instructions

### Step 1: Assess Requirements

Answer these questions:

1. **Performance priority** (1-5): How critical is raw throughput?
2. **Ecosystem needs** (1-5): Do you need many third-party middleware?
3. **TypeScript strictness** (1-5): How important is type safety?
4. **Team experience**: Familiar with which frameworks?
5. **Deployment target**: Node.js? Edge? Multi-platform?
6. **Project size**: Startup/prototype? Enterprise?

### Step 2: Apply Decision Tree

```
Is edge deployment required?
├── YES → Hono
└── NO → Continue

Is maximum performance critical (>10k req/s)?
├── YES → Fastify
└── NO → Continue

Is the team very familiar with Express?
├── YES → Express (if perf acceptable) or Fastify (similar patterns)
└── NO → Continue

Is this a minimal/prototype project?
├── YES → Hono or Express
└── NO → Fastify (for production-grade features)
```

### Step 3: Validate Choice

Run a quick benchmark with your typical payload:

```bash
# Using autocannon
npm install -g autocannon

# Start your test server then:
autocannon -c 100 -d 10 http://localhost:3000/api/test
```

## Examples

### Example 1: High-Traffic API

**Requirements**:
- 50k+ requests/second
- Strong TypeScript support
- Production enterprise app

**Recommendation**: **Fastify**
- Best performance among feature-rich frameworks
- Built-in validation with TypeBox
- Mature plugin ecosystem

### Example 2: Edge-Deployed API

**Requirements**:
- Deploy to Cloudflare Workers
- Minimal cold start
- Small bundle size

**Recommendation**: **Hono**
- Native edge support
- 20KB bundle
- Works on all edge platforms

### Example 3: Rapid Prototype

**Requirements**:
- Quick to market
- Use existing npm middleware
- Team knows Express

**Recommendation**: **Express** or **Hono**
- Express: Maximum compatibility
- Hono: Similar API, better performance

### Example 4: Microservices Architecture

**Requirements**:
- Multiple small services
- Schema validation
- Service composition

**Recommendation**: **Fastify**
- Plugin system for composition
- Built-in validation
- High performance per service

## Framework Migration Paths

### Express to Fastify

```typescript
// Express
app.use(bodyParser.json());
app.use('/api', router);

// Fastify (similar patterns)
app.addContentTypeParser('application/json', fastify.json());
app.register(routes, { prefix: '/api' });
```

### Express to Hono

```typescript
// Express
app.get('/users/:id', (req, res) => {
  res.json({ id: req.params.id });
});

// Hono (nearly identical)
app.get('/users/:id', (c) => {
  return c.json({ id: c.req.param('id') });
});
```

## Best Practices

1. **Benchmark with your workload** - Generic benchmarks may not apply
2. **Consider team expertise** - Learning curve affects velocity
3. **Check ecosystem** - Ensure needed libraries exist
4. **Plan for scaling** - Choose for production, not just MVP
5. **Evaluate deployment** - Edge needs different frameworks

## Success Criteria

- [ ] Requirements documented
- [ ] Decision tree applied
- [ ] Benchmark run with realistic payload
- [ ] Team consensus reached
- [ ] Migration path identified (if applicable)

## References

- [Fastify Benchmarks](https://www.fastify.io/benchmarks/)
- [Web Framework Benchmarks](https://web-frameworks-benchmark.netlify.app/)
- [Hono Comparison](https://hono.dev/concepts/benchmarks)
