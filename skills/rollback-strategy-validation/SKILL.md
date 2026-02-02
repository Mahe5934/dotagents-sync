---
name: rollback-strategy-validation
description: Validate rollback strategies for safe deployments. Covers rollback procedures, data migration reversibility, and deployment safety. Use when planning deployments.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: operations
  tags: [operations, rollback, deployment, safety]
---

# Rollback Strategy Validation

## When to use this skill

Use when validating that deployments can be safely rolled back.

## Rollback Checklist

### Code Rollback
- [ ] Previous version deployable
- [ ] No breaking schema changes
- [ ] Feature flags allow gradual rollout
- [ ] Monitoring detects issues quickly

### Database Rollback
- [ ] Migrations are reversible
- [ ] New columns nullable or have defaults
- [ ] No data deleted in migration
- [ ] Backward compatible changes

## Safe Migration Pattern

```markdown
Deploy Order:
1. Add new column (nullable)
2. Deploy code using new column
3. Backfill data
4. Make column required
5. Remove old column (later release)

Rollback at any step is safe!
```

## Rollback Procedures

### Vercel/Cloudflare
```bash
# Instant rollback to previous
vercel rollback
```

### Database
```bash
# Prisma
npx prisma migrate reset
npx prisma migrate deploy

# Drizzle
npm run db:migrate:down
```

## Validation Questions

1. Can we deploy the previous version right now?
2. Will data created after deploy work with old code?
3. How long until we detect a problem?
4. What's the maximum rollback time?

## Success Criteria

- [ ] Rollback procedure documented
- [ ] Database changes reversible
- [ ] Tested rollback in staging
- [ ] Rollback time acceptable
