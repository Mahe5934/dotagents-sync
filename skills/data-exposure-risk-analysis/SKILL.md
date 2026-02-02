---
name: data-exposure-risk-analysis
description: Meta-skill for analyzing and preventing data exposure risks. Covers sensitive data identification, response filtering, and logging sanitization. Use when auditing data handling practices.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: security
  tags: [security, data-exposure, privacy, audit]
---

# Data Exposure Risk Analysis

## When to use this skill

Use when auditing applications for potential data exposure risks.

## Sensitive Data Types

| Type | Examples | Protection |
|------|----------|------------|
| PII | Email, name, address | Encrypt, minimize |
| Financial | Card numbers, bank | Tokenize, mask |
| Auth | Passwords, tokens | Hash, never log |
| Health | Medical records | Encrypt, restrict |

## Audit Checklist

### API Responses
- [ ] Passwords never returned
- [ ] Internal IDs not exposed
- [ ] Only necessary fields returned

### Logging
- [ ] Sensitive fields redacted
- [ ] No tokens in logs
- [ ] No PII in error messages

### Code Review
```typescript
// BAD - exposes password hash
return user;

// GOOD - selects only safe fields
const { passwordHash, ...safeUser } = user;
return safeUser;
```

### Database
- [ ] Sensitive columns encrypted
- [ ] Backups encrypted
- [ ] Access logging enabled

## Prevention Patterns

```typescript
// Response sanitization
const sanitize = (user: User) => ({
  id: user.id,
  email: user.email,
  name: user.name
  // Explicitly include only safe fields
});
```

## Success Criteria

- [ ] All sensitive data identified
- [ ] Responses sanitized
- [ ] Logs sanitized
- [ ] No accidental exposure paths
