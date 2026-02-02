---
name: regeneration-on-failure
description: Meta-skill for handling generation failures and retry strategies. Covers error analysis, alternative approaches, and graceful degradation. Use when initial generation attempts fail.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, retry, failure, recovery]
---

# Regeneration on Failure

## When to use this skill

Use when code generation fails and requires alternative approaches.

## Instructions

### Step 1: Analyze Failure

| Failure Type | Cause | Action |
|--------------|-------|--------|
| Syntax error | Invalid generation | Regenerate with corrections |
| Missing import | Incomplete context | Add missing dependencies |
| Type error | Wrong types | Fix type annotations |
| Runtime error | Logic issue | Debug and fix |

### Step 2: Apply Recovery Strategy

```markdown
1. Identify specific error
2. Adjust generation approach
3. Simplify if complex
4. Regenerate affected section only
5. Validate fix
```

### Step 3: Alternative Approaches

- Try different library/pattern
- Simplify implementation
- Split into smaller parts
- Use fallback skill

## Recovery Patterns

1. **Partial regeneration** - Fix only broken section
2. **Approach switch** - Use alternative pattern
3. **Simplification** - Reduce complexity
4. **Manual intervention** - Flag for user review

## Success Criteria

- [ ] Error identified
- [ ] Recovery strategy applied
- [ ] Code now works
- [ ] Root cause documented
