---
name: rest-api-versioning
description: Implement API versioning strategies including URL path, header, and query parameter approaches. Use when evolving APIs without breaking existing clients, managing multiple API versions, or planning backward-compatible changes.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic patterns for Express, Fastify, Hono, Next.js.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: backend
  runtime: multi
  platform: multi
  tags: [api-versioning, backward-compatibility, deprecation, semver, api-evolution]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# REST API Versioning

## When to use this skill

Use this skill when implementing API versioning to evolve your API while maintaining backward compatibility.

**Primary Use Cases:**
- Introducing breaking changes to existing APIs
- Supporting multiple API versions simultaneously
- Planning API deprecation and sunset strategies
- Managing version-specific routing

**Trigger Keywords**: 
API versioning, v1, v2, breaking changes, backward compatibility, deprecation, API evolution, sunset header, semantic versioning

**Related Skills**:
- `rest-api-design` - Core REST API patterns
- `api-error-handling-standards` - Version-aware error responses

**When NOT to use**:
- Internal APIs with coordinated deployments
- GraphQL APIs (use schema evolution instead)
- tRPC APIs (type-safe evolution)

---

## Prerequisites

### Required Knowledge
- REST API fundamentals
- HTTP headers and status codes
- Semantic versioning concepts

### Required Tools
- Node.js (version 18.0.0+)
- HTTP server framework (Express, Fastify, Hono)

---

## Instructions

### Step 1: Choose Versioning Strategy

```javascript
// Strategy 1: URL Path Versioning (Most Common)
GET /v1/products
GET /v2/products

// Strategy 2: Header Versioning
GET /products
Headers: X-API-Version: 1

// Strategy 3: Query Parameter Versioning
GET /products?version=1
```

**Decision Matrix:**
```plaintext
| Factor         | URL Path | Header | Query Param |
|----------------|----------|--------|-------------|
| Visibility     | High     | Low    | Medium      |
| Cacheability   | High     | Medium | Low         |
| Implementation | Easy     | Medium | Easy        |
```

### Step 2: Implement URL Path Versioning

```javascript
// express-versioning.js
import express from 'express';

const app = express();

// Version 1 routes
const v1Router = express.Router();
v1Router.get('/products', async (req, res) => {
  const products = await getProductsV1();
  res.json({ data: products });
});

// Version 2 routes
const v2Router = express.Router();
v2Router.get('/products', async (req, res) => {
  const products = await getProductsV2();
  res.json({ data: products, meta: { version: '2.0' } });
});

app.use('/v1', v1Router);
app.use('/v2', v2Router);

app.listen(3000);
```

### Step 3: Implement Header Versioning

```javascript
function extractVersion(req, res, next) {
  const customHeader = req.headers['x-api-version'];
  req.apiVersion = parseInt(customHeader || '2', 10);
  res.set('X-API-Version', req.apiVersion);
  next();
}

app.use(extractVersion);

app.get('/products', async (req, res) => {
  const handler = req.apiVersion === 1 ? getProductsV1 : getProductsV2;
  const products = await handler();
  res.json({ data: products });
});
```

### Step 4: Add Deprecation Headers

```javascript
function addDeprecationHeaders(version) {
  return (req, res, next) => {
    if (version === 'v1') {
      res.set('Deprecation', 'true');
      res.set('Sunset', 'Sat, 01 Jan 2025 00:00:00 GMT');
      res.set('Link', '</v2>; rel="successor-version"');
    }
    next();
  };
}

app.use('/v1', addDeprecationHeaders('v1'), v1Router);
```

---

## Examples

### Example 1: URL Path Versioning

```javascript
// Mount versioned routes
app.use('/v1', v1Router);
app.use('/v2', v2Router);

// Redirect unversioned to latest
app.get('/products', (req, res) => {
  res.redirect(301, '/v2/products');
});
```

### Example 2: Date-Based Versioning

```javascript
const VERSIONS = {
  '2024-01-15': handlersV20240115,
  '2023-06-01': handlersV20230601
};

app.use((req, res, next) => {
  const version = req.headers['api-version'] || '2024-01-15';
  req.handler = VERSIONS[version];
  next();
});
```

---

## Edge Cases

### Case 1: Unsupported Version

```javascript
function validateVersion(req, res, next) {
  const supported = ['v1', 'v2'];
  if (!supported.includes(req.params.version)) {
    return res.status(400).json({
      error: { code: 'UNSUPPORTED_VERSION', supportedVersions: supported }
    });
  }
  next();
}
```

### Case 2: Sunset Version

```javascript
if (new Date() > sunsetDate) {
  return res.status(410).json({
    error: { code: 'VERSION_SUNSET', replacement: 'v2' }
  });
}
```

---

## Troubleshooting

### Issue: Clients Not Sending Version Header

**Solution**: Log usage and warn about implicit versioning.

```javascript
if (!req.headers['x-api-version']) {
  res.set('X-Version-Warning', 'No version specified. Using default.');
}
```

---

## Best Practices

### 1. Choose One Strategy Consistently
Use the same versioning approach across all endpoints.

### 2. Support Two Major Versions
Give clients time to migrate from n-1 to n.

### 3. Communicate Deprecation Clearly
Use Deprecation and Sunset headers per RFC 8594.

---

## Success Criteria

- [ ] Multiple versions coexist correctly
- [ ] Deprecation headers set for old versions
- [ ] Sunset versions return 410 Gone
- [ ] Version routing adds less than 1ms latency

---

## References

- [RFC 8594 - The Sunset HTTP Header](https://www.rfc-editor.org/rfc/rfc8594)
- [Stripe API Versioning](https://stripe.com/docs/api/versioning)
- [rest-api-design](../rest-api-design/SKILL.md)
