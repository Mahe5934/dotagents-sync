---
name: rate-limit-policy-validation
description: Meta-skill for validating rate limiting policies and implementations. Covers policy design, bypass prevention, and limit effectiveness testing. Use when auditing rate limiting configurations.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: security
  tags: [security, rate-limiting, policy, validation]
---

# Rate Limit Policy Validation

## When to use this skill

Use when validating rate limiting policies protect against abuse.

## Policy Design

| Endpoint Type | Limit | Window | Reason |
|---------------|-------|--------|--------|
| Login | 5 | 15 min | Brute force prevention |
| Password reset | 3 | 1 hour | Abuse prevention |
| API general | 100 | 1 min | Fair usage |
| Expensive ops | 10 | 1 min | Resource protection |

## Validation Checklist

### Coverage
- [ ] All endpoints have limits
- [ ] Auth endpoints have stricter limits
- [ ] Expensive operations protected

### Bypass Prevention
- [ ] IP + User ID combination
- [ ] Headers cannot be spoofed
- [ ] Distributed attacks considered

### Response Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640000000
Retry-After: 60
```

### Testing
```bash
# Test rate limit enforcement
for i in {1..150}; do curl -s api/endpoint; done
# Should see 429 after limit exceeded
```

## Success Criteria

- [ ] All endpoints rate limited
- [ ] Limits appropriate to risk
- [ ] Bypass attempts blocked
- [ ] Proper headers returned
