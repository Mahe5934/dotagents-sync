---
name: conflict-resolution
description: Meta-skill for resolving conflicts between skills or patterns. Covers pattern incompatibility, version conflicts, and architectural decisions. Use when skills recommend conflicting approaches.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, conflicts, resolution, patterns]
---

# Conflict Resolution

## When to use this skill

Use when selected skills or patterns conflict with each other.

**Primary Use Cases:**
- Incompatible library versions
- Conflicting architectural patterns
- Overlapping functionality decisions
- Framework-specific conflicts

## Instructions

### Step 1: Identify Conflict Type

| Type | Example | Resolution |
|------|---------|------------|
| Version | React 18 vs 19 patterns | Use version-specific skill |
| Pattern | REST vs GraphQL | Pick based on requirements |
| Library | Drizzle vs Prisma | Choose one ORM |
| Runtime | Node vs Edge | Check deployment target |

### Step 2: Apply Resolution Strategy

```markdown
## Resolution Priority
1. Project constraints (existing tech)
2. User requirements (explicit needs)
3. Skill recommendation (best practice)
4. Default preference (most common)
```

### Step 3: Document Decision

```markdown
## Decision: Drizzle over Prisma
- **Reason**: Edge runtime requirement
- **Trade-off**: Less magic, more explicit queries
- **Mitigation**: Use query builder skill
```

## Common Conflicts

| Conflict | Resolution |
|----------|------------|
| Clerk vs Auth.js | Clerk for managed, Auth.js for self-hosted |
| Zod vs TypeBox | Zod for runtime, TypeBox for Fastify |
| Zustand vs Context | Zustand for global, Context for component tree |

## Success Criteria

- [ ] All conflicts identified
- [ ] Resolution strategy applied
- [ ] Decision documented
- [ ] No incompatible patterns remain
