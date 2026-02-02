---
name: spec-compliance-validation
description: Meta-skill for validating implementation against specifications. Covers requirement traceability, API contract validation, and compliance checking. Use when verifying implementation matches spec.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, compliance, validation, specifications]
---

# Spec Compliance Validation

## When to use this skill

Use when verifying implementation matches provided specifications or requirements.

## Instructions

### Step 1: Create Requirement Traceability

| Requirement | Implementation | Status |
|-------------|----------------|--------|
| User can sign up | POST /auth/signup | Done |
| Email verification | sendVerificationEmail() | Done |
| Password reset | POST /auth/reset | Pending |

### Step 2: Validate API Contracts

```typescript
// OpenAPI spec says:
// POST /users -> 201 { id, email, name }

// Verify implementation matches:
const response = await POST('/users', { email, name });
assert(response.status === 201);
assert(response.body.id);
assert(response.body.email);
assert(response.body.name);
```

### Step 3: Check Edge Cases

```markdown
## Spec Edge Cases
- [ ] Empty input handled
- [ ] Invalid input returns 400
- [ ] Unauthorized returns 401
- [ ] Not found returns 404
```

### Step 4: Document Deviations

```markdown
## Spec Deviations
| Spec | Implementation | Reason |
|------|----------------|--------|
| Returns XML | Returns JSON | Modern default |
```

## Compliance Checklist

- [ ] All endpoints implemented
- [ ] Response shapes match spec
- [ ] Error codes correct
- [ ] Edge cases covered
- [ ] Deviations documented

## Success Criteria

- [ ] All requirements traced to code
- [ ] API contracts validated
- [ ] Deviations documented and justified
