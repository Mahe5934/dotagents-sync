---
name: tenant-isolation-audit
description: Meta-skill for auditing tenant isolation in multi-tenant applications. Covers data isolation verification, cross-tenant access prevention, and isolation patterns. Use when building or reviewing multi-tenant systems.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: security
  tags: [security, multi-tenant, isolation, audit]
---

# Tenant Isolation Audit

## When to use this skill

Use when auditing or implementing tenant isolation in multi-tenant applications.

## Isolation Patterns

| Pattern | Isolation Level | Complexity |
|---------|----------------|------------|
| Separate databases | Highest | High |
| Separate schemas | High | Medium |
| Row-level security | Medium | Low |
| Application-level | Lowest | Lowest |

## Audit Checklist

### Data Isolation
- [ ] All queries filter by tenant ID
- [ ] No cross-tenant data leakage possible
- [ ] Tenant ID validated on every request

### Access Control
- [ ] Users can only access their tenant
- [ ] API keys scoped to tenant
- [ ] Admin access properly restricted

### Database Level
```sql
-- RLS Policy Example
CREATE POLICY tenant_isolation ON orders
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

### Application Level
```typescript
// Middleware ensures tenant context
app.use((req, res, next) => {
  const tenantId = req.user.tenantId;
  if (!tenantId) return res.status(403).json({ error: 'No tenant' });
  req.tenantId = tenantId;
  next();
});
```

## Success Criteria

- [ ] No queries without tenant filter
- [ ] RLS policies or equivalent in place
- [ ] Cross-tenant access tested and blocked
