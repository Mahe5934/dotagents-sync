---
name: execution-order-optimization
description: Meta-skill for optimizing task execution order. Covers dependency analysis, parallel execution opportunities, and critical path identification. Use when sequencing implementation steps.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, optimization, execution, sequencing]
---

# Execution Order Optimization

## When to use this skill

Use when determining optimal order for executing implementation steps.

**Primary Use Cases:**
- Multi-file changes requiring specific order
- Database migrations before code changes
- Configuration before implementation

## Instructions

### Step 1: Build Dependency Graph

```
Schema → Migrations → Repository → Routes → Tests
                  ↘ Types ↗
```

### Step 2: Identify Parallel Opportunities

| Phase | Parallel Tasks |
|-------|----------------|
| 1 | Schema, Types, Config |
| 2 | Migrations, Repository |
| 3 | Routes, Middleware |
| 4 | Tests, Documentation |

### Step 3: Define Critical Path

1. **Blocking tasks first** - Schema before queries
2. **Shared dependencies early** - Types before implementation
3. **Tests alongside code** - Not as afterthought

### Step 4: Optimize for Safety

```markdown
Safe Order:
1. Add columns (backward compatible)
2. Deploy new code
3. Migrate data
4. Remove old columns

Risky Order:
1. Remove columns ❌
2. Deploy new code (breaks!)
```

## Optimization Rules

1. **Database before code** - Schema must exist
2. **Types before implementation** - Catch errors early
3. **Config before runtime** - Environment ready
4. **Backward compatible first** - Safe deployments

## Success Criteria

- [ ] No circular dependencies
- [ ] Parallel tasks identified
- [ ] Critical path defined
- [ ] Safe migration order established
