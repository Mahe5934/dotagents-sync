---
name: best-practice-alignment
description: Meta-skill for aligning implementations with best practices. Covers pattern validation, code quality standards, and recommendations. Use when ensuring code follows best practices.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, best-practices, quality, standards]
---

# Best Practice Alignment

## When to use this skill

Use when validating implementations follow established best practices.

## Best Practice Checklist

### Code Quality
- [ ] Functions under 50 lines
- [ ] Single responsibility principle
- [ ] Meaningful variable names
- [ ] No nested callbacks (use async/await)

### TypeScript
- [ ] No `any` types
- [ ] Interfaces for objects
- [ ] Strict mode enabled
- [ ] Proper error types

### API Design
- [ ] RESTful conventions
- [ ] Proper status codes
- [ ] Input validation
- [ ] Error responses formatted

### Security
- [ ] Input sanitized
- [ ] Auth on protected routes
- [ ] Secrets in env vars
- [ ] CORS configured

### Performance
- [ ] Database queries optimized
- [ ] N+1 queries avoided
- [ ] Pagination implemented
- [ ] Caching considered

## Alignment Process

1. Review against checklist
2. Identify deviations
3. Apply corrections
4. Document exceptions (with justification)

## Success Criteria

- [ ] All checklist items pass or documented exception
- [ ] Code follows project conventions
- [ ] No anti-patterns present
