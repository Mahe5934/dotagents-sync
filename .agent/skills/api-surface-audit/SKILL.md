---
name: api-surface-audit
description: Meta-skill for auditing API surface area, consistency, and adherence to design standards. Covers endpoint inventory, response format validation, and breaking change detection. Use when reviewing API implementations or preparing for API releases.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic API auditing patterns.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [api-audit, meta-skill, quality, consistency, review]
allowed-tools: Read Write
---

# API Surface Audit

## When to use this skill

Use this skill when auditing an API for consistency, completeness, and adherence to design standards.

**Primary Use Cases:**
- Pre-release API review
- API consistency validation
- Breaking change detection
- Documentation accuracy check

**Trigger Keywords**: 
API audit, API review, consistency check, breaking changes, API surface, endpoint review

---

## Audit Checklist

### 1. Endpoint Inventory

```markdown
## Endpoint Audit
| Method | Path | Auth | Description | Status |
|--------|------|------|-------------|--------|
| GET    | /users | Required | List users | ✅ |
| POST   | /users | Required | Create user | ✅ |
| GET    | /users/:id | Required | Get user | ✅ |
| ...    | ...   | ...  | ...         | ...    |

### Missing Endpoints
- [ ] DELETE /users/:id - Not implemented
- [ ] PATCH /users/:id - Uses PUT instead (breaking if changed)
```

### 2. Response Format Consistency

```markdown
## Response Format Audit

### Success Responses
- [ ] All endpoints use `{ data: ... }` wrapper
- [ ] Pagination uses `{ data, meta: { page, limit, total } }`
- [ ] Single resources return objects, not arrays

### Error Responses
- [ ] All errors use `{ error: { code, message } }` format
- [ ] Error codes are consistent (e.g., NOT_FOUND, VALIDATION_ERROR)
- [ ] HTTP status codes match error types

### Inconsistencies Found
| Endpoint | Issue | Recommendation |
|----------|-------|----------------|
| GET /legacy/items | Returns bare array | Wrap in { data: [] } |
```

### 3. Status Code Audit

```markdown
## Status Code Audit

### Required Mappings
- 200 OK: Successful GET, PUT, PATCH
- 201 Created: Successful POST (with Location header)
- 204 No Content: Successful DELETE
- 400 Bad Request: Malformed request
- 401 Unauthorized: Missing/invalid auth
- 403 Forbidden: Valid auth, no permission
- 404 Not Found: Resource doesn't exist
- 422 Unprocessable Entity: Validation failed
- 429 Too Many Requests: Rate limited

### Violations Found
| Endpoint | Current | Expected | Fix |
|----------|---------|----------|-----|
| DELETE /users/:id | 200 | 204 | Remove response body |
```

### 4. Breaking Change Detection

```markdown
## Breaking Change Analysis

### Safe Changes (Non-Breaking)
- [ ] Adding new optional fields to responses
- [ ] Adding new endpoints
- [ ] Adding new optional query parameters

### Breaking Changes (Require Version Bump)
- [ ] Removing fields from responses
- [ ] Changing field types
- [ ] Removing endpoints
- [ ] Changing URL structure
- [ ] Modifying required parameters

### Detected Breaking Changes
| Change | Impact | Migration |
|--------|--------|-----------|
| Removed `user.role` field | High | Use `user.roles[]` |
```

---

## Audit Process

### Step 1: Generate Endpoint Map

```typescript
// Extract all routes from codebase
function auditRoutes(app) {
  const routes = [];
  
  app.stack.forEach(layer => {
    if (layer.route) {
      routes.push({
        path: layer.route.path,
        methods: Object.keys(layer.route.methods),
        middleware: layer.route.stack.length
      });
    }
  });
  
  return routes;
}
```

### Step 2: Validate Response Schemas

```typescript
// Compare actual responses against OpenAPI spec
async function validateResponses(spec, baseUrl) {
  const results = [];
  
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, config] of Object.entries(methods)) {
      const response = await fetch(`${baseUrl}${path}`, { method });
      const body = await response.json();
      const valid = ajv.validate(config.responses[response.status], body);
      
      results.push({ path, method, status: response.status, valid });
    }
  }
  
  return results;
}
```

---

## Success Criteria

- [ ] All endpoints documented in inventory
- [ ] Response formats are consistent
- [ ] Status codes follow conventions
- [ ] Breaking changes identified and documented
- [ ] OpenAPI spec matches implementation

---

## References

- [rest-api-design](../rest-api-design/SKILL.md)
- [rest-api-versioning](../rest-api-versioning/SKILL.md)
