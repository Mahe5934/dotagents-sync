---
name: self-review-loop
description: Meta-skill for self-reviewing generated code and outputs. Covers quality checks, pattern validation, and iterative improvement. Use when validating implementation quality.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, review, quality, validation]
---

# Self-Review Loop

## When to use this skill

Use after generating code to validate quality and correctness.

**Primary Use Cases:**
- Post-implementation review
- Pattern compliance checking
- Error detection before commit
- Quality gate validation

## Instructions

### Step 1: Syntax and Type Check

```markdown
## Checklist
- [ ] No TypeScript errors
- [ ] Imports resolve correctly
- [ ] No unused variables
- [ ] Proper type annotations
```

### Step 2: Pattern Compliance

```markdown
## Pattern Review
- [ ] Follows skill recommendations
- [ ] Consistent with codebase style
- [ ] No anti-patterns introduced
- [ ] Error handling complete
```

### Step 3: Security Review

```markdown
## Security Checklist
- [ ] No hardcoded secrets
- [ ] Input validation present
- [ ] Auth checks in place
- [ ] No SQL injection vectors
```

### Step 4: Completeness Check

```markdown
## Completeness
- [ ] All requirements addressed
- [ ] Edge cases handled
- [ ] Error states covered
- [ ] Tests included (if required)
```

### Step 5: Iterate if Needed

```
Generate → Review → Issues Found → Fix → Review → Pass → Complete
                  ↓
              No Issues → Complete
```

## Review Criteria

| Category | Pass Condition |
|----------|---------------|
| Types | No any, proper inference |
| Errors | All caught and handled |
| Security | No vulnerabilities |
| Style | Matches codebase |

## Success Criteria

- [ ] All checklist items pass
- [ ] No critical issues remain
- [ ] Code ready for commit
