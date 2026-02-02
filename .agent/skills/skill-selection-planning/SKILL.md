---
name: skill-selection-planning
description: Meta-skill for selecting and sequencing skills for complex tasks. Covers skill dependency analysis, capability matching, and execution planning. Use when orchestrating multiple skills for a task.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, planning, orchestration, skill-selection]
---

# Skill Selection Planning

## When to use this skill

Use when planning which skills to apply for a complex task requiring multiple capabilities.

**Primary Use Cases:**
- Multi-step implementation tasks
- Technology stack decisions
- Capability gap identification
- Skill dependency resolution

## Instructions

### Step 1: Analyze Task Requirements

```markdown
## Task Analysis Checklist
- [ ] Identify core technologies needed
- [ ] List required capabilities (auth, database, deployment)
- [ ] Determine skill dependencies
- [ ] Check for conflicting patterns
```

### Step 2: Match Skills to Requirements

| Requirement | Primary Skill | Fallback |
|-------------|---------------|----------|
| PostgreSQL queries | drizzle-query-building | prisma-client-patterns |
| Authentication | clerk-integration | authjs-providers-setup |
| API design | fastify-api-design | express-api-design |

### Step 3: Resolve Dependencies

```
1. Database schema (postgres-schema-design)
   └── 2. ORM setup (drizzle-orm-patterns)
       └── 3. API routes (fastify-api-design)
           └── 4. Authentication (clerk-integration)
               └── 5. Deployment (vercel-nextjs-deployment)
```

### Step 4: Validate Compatibility

- Check framework versions match
- Verify runtime compatibility (Node.js, Edge, Bun)
- Ensure no conflicting patterns

## Selection Criteria

1. **Specificity** - Prefer specific skills over general ones
2. **Recency** - Prefer skills for current versions
3. **Compatibility** - Ensure skills work together
4. **Coverage** - Minimize skill count while covering requirements

## Success Criteria

- [ ] All requirements mapped to skills
- [ ] Dependencies resolved in correct order
- [ ] No conflicting patterns selected
- [ ] Execution sequence defined
