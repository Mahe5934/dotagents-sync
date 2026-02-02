---
name: security-boundary-validation
description: Meta-skill for validating security boundaries in application architecture. Covers trust zone analysis, privilege escalation prevention, and security checkpoint verification. Use when reviewing application security design or auditing existing systems.
license: Apache-2.0
compatibility: Designed for Claude Code.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [security, validation, architecture, boundaries, meta-skill]
allowed-tools: Read Write
---

# Security Boundary Validation

## When to use this skill

Use this meta-skill when validating security boundaries and trust zones in application architecture.

**Primary Use Cases:**
- Reviewing application security architecture
- Auditing authentication/authorization flows
- Validating data flow security
- Checking privilege escalation vectors

**Trigger Keywords**: security audit, trust boundary, privilege escalation, security review, access control audit

**Related Skills**: `jwt-implementation`, `rate-limiting-strategies`, `cors-configuration`

---

## Security Boundary Checklist

### 1. Authentication Boundaries

```
[ ] All routes categorized as public vs protected
[ ] Authentication checked at middleware/gateway level
[ ] No authentication bypass in route handlers
[ ] Session/token validation on every protected request
[ ] Authentication state cannot be forged client-side
```

### 2. Authorization Boundaries

```
[ ] Resource ownership verified before access
[ ] Role checks at data layer, not just UI
[ ] No direct object reference vulnerabilities
[ ] Privilege escalation paths analyzed
[ ] Default deny policy implemented
```

### 3. Data Boundaries

```
[ ] Input validation at trust boundary
[ ] Output encoding for different contexts
[ ] Sensitive data not leaked in errors
[ ] Database queries parameterized
[ ] File uploads validated and isolated
```

### 4. Network Boundaries

```
[ ] Internal APIs not exposed externally
[ ] CORS configured restrictively
[ ] Rate limiting on public endpoints
[ ] TLS required for sensitive data
[ ] Internal service auth implemented
```

---

## Validation Process

### Step 1: Map Trust Zones

```
+------------------+     +------------------+     +------------------+
|   PUBLIC ZONE    |     |   AUTH ZONE      |     |   ADMIN ZONE     |
|                  |     |                  |     |                  |
| - Landing page   |     | - Dashboard      |     | - User mgmt      |
| - Sign-in        |---->| - Profile        |---->| - System config  |
| - Public API     |     | - User API       |     | - Audit logs     |
+------------------+     +------------------+     +------------------+
        ^                        ^                        ^
        |                        |                        |
   No auth               Session/JWT               Admin role
```

### Step 2: Verify Boundary Transitions

```typescript
// For each boundary transition, verify:
const boundaryChecks = {
  // Public -> Authenticated
  'public-to-auth': {
    mechanism: 'JWT verification in middleware',
    location: 'middleware.ts:15',
    verified: true,
  },
  // Authenticated -> Admin
  'auth-to-admin': {
    mechanism: 'Role check in route handler',
    location: 'app/admin/layout.tsx:8',
    verified: true,
  },
};
```

### Step 3: Test Attack Vectors

```typescript
const attackVectors = [
  {
    name: 'Direct object reference',
    test: 'Access /api/users/OTHER_USER_ID',
    expected: '403 Forbidden',
    blocked: true,
  },
  {
    name: 'Role escalation',
    test: 'Modify role in JWT payload',
    expected: 'Signature validation fails',
    blocked: true,
  },
  {
    name: 'CSRF',
    test: 'Submit form from external site',
    expected: 'SameSite cookie blocks',
    blocked: true,
  },
];
```

---

## Common Vulnerabilities

### Broken Access Control
```typescript
// VULNERABLE - No ownership check
app.get('/api/documents/:id', async (req, res) => {
  const doc = await db.document.findById(req.params.id);
  return res.json(doc);
});

// SECURE - Ownership verified
app.get('/api/documents/:id', async (req, res) => {
  const doc = await db.document.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  return res.json(doc);
});
```

---

## Validation Report Template

```markdown
## Security Boundary Audit Report

### Summary
- Total boundaries identified: X
- Properly protected: X
- Issues found: X

### Boundaries Reviewed
1. Public -> Authenticated: PASS
2. User -> Admin: PASS
3. API -> Database: PASS

### Issues Found
- None / List of issues

### Recommendations
- List of improvements
```

---

## Success Criteria

- [ ] All trust zones documented
- [ ] Transitions require explicit validation
- [ ] Attack vectors tested
- [ ] No privilege escalation paths
- [ ] Default deny policy enforced

---

## References

- [OWASP Security Design Principles](https://owasp.org/www-project-developer-guide/draft/design/web_app_checklist/checklist)
