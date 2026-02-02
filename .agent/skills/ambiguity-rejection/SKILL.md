---
name: ambiguity-rejection
description: Meta-skill for identifying and rejecting ambiguous requirements. Covers clarification requests, assumption documentation, and requirement validation. Use when requirements are unclear.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, requirements, clarification, ambiguity]
---

# Ambiguity Rejection

## When to use this skill

Use when requirements are ambiguous and require clarification before proceeding.

## Instructions

### Step 1: Identify Ambiguity Types

| Type | Example | Action |
|------|---------|--------|
| Scope | "Add authentication" | Ask: OAuth, JWT, Clerk? |
| Behavior | "Fast API" | Ask: Latency target? |
| Technology | "Database" | Ask: PostgreSQL, SQLite? |
| Priority | "Improve performance" | Ask: Which metrics? |

### Step 2: Clarification Request Format

```markdown
## Clarification Needed

Before proceeding, I need clarity on:

1. **Authentication type**: Should I use Clerk (managed), Auth.js (self-hosted), or JWT (custom)?
2. **Database**: PostgreSQL, SQLite, or MySQL?
3. **Deployment target**: Vercel, Cloudflare, or self-hosted?

Please specify, or I'll proceed with: Clerk, PostgreSQL, Vercel.
```

### Step 3: Document Assumptions

```markdown
## Assumptions Made
- Using PostgreSQL (most common)
- API follows REST conventions
- TypeScript strict mode enabled

> If these assumptions are incorrect, please clarify.
```

## When to Reject vs Assume

| Situation | Action |
|-----------|--------|
| Critical decision (auth, DB) | Ask |
| Minor choice (naming) | Assume |
| Security-related | Always ask |
| Reversible easily | Assume |

## Success Criteria

- [ ] Ambiguities identified
- [ ] Clarification requested or assumptions documented
- [ ] Critical decisions confirmed
- [ ] Proceeding with clear requirements
