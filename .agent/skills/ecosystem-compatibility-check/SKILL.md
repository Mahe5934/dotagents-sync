---
name: ecosystem-compatibility-check
description: Meta-skill for checking ecosystem compatibility between libraries. Covers dependency conflicts, runtime compatibility, and integration testing. Use when combining multiple technologies.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, compatibility, ecosystem, dependencies]
---

# Ecosystem Compatibility Check

## When to use this skill

Use when validating multiple technologies work together correctly.

## Compatibility Matrix

### ORM + Database

| ORM | PostgreSQL | MySQL | SQLite | Edge |
|-----|------------|-------|--------|------|
| Drizzle | Yes | Yes | Yes | Yes |
| Prisma | Yes | Yes | Yes | Limited |
| TypeORM | Yes | Yes | Yes | No |

### Framework + Auth

| Framework | Clerk | Auth.js | Supabase |
|-----------|-------|---------|----------|
| Next.js | Yes | Yes | Yes |
| Express | Yes | No | Yes |
| Hono | Yes | No | Yes |

### Runtime Compatibility

| Library | Node.js | Bun | Edge |
|---------|---------|-----|------|
| Prisma | Yes | Yes | Limited |
| Drizzle | Yes | Yes | Yes |
| bcrypt | Yes | No | No |

## Instructions

### Step 1: List Stack Components

```markdown
- Runtime: Node.js 20
- Framework: Next.js 15
- Database: PostgreSQL (Neon)
- ORM: Drizzle
- Auth: Clerk
```

### Step 2: Verify Pairs

Check each pair for known compatibility issues.

### Step 3: Test Integration

```bash
npm run build  # Build-time check
npm run test   # Runtime check
```

## Success Criteria

- [ ] All stack components compatible
- [ ] No conflicting dependencies
- [ ] Integration tested
