---
name: secrets-handling-audit
description: Meta-skill for auditing secrets handling practices. Covers secret storage, rotation, access control, and leak prevention. Use when reviewing secrets management.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: security
  tags: [security, secrets, credentials, audit]
---

# Secrets Handling Audit

## When to use this skill

Use when auditing how secrets are stored, accessed, and managed.

## Secret Types

| Type | Example | Storage |
|------|---------|---------|
| API Keys | Stripe, Clerk | Env vars |
| Database | Connection strings | Env vars |
| Signing | JWT secrets | Env vars |
| Encryption | AES keys | Vault |

## Audit Checklist

### Storage
- [ ] No secrets in code
- [ ] No secrets in git history
- [ ] Environment variables used
- [ ] Production secrets separate from dev

### Access
- [ ] Least privilege access
- [ ] Secrets not logged
- [ ] Secrets not in error messages

### Rotation
- [ ] Rotation procedure documented
- [ ] Secrets can be rotated without downtime
- [ ] Old secrets revoked

### Code Review
```typescript
// BAD
const apiKey = "sk_live_xxx";

// GOOD
const apiKey = process.env.API_KEY;
if (!apiKey) throw new Error('API_KEY not configured');
```

### Git Check
```bash
# Check for leaked secrets
git log -p | grep -E "(sk_live|password|secret)" 
```

## Prevention

- Use `.env.example` with placeholders
- Add secrets patterns to `.gitignore`
- Use secret scanning in CI

## Success Criteria

- [ ] No hardcoded secrets
- [ ] Secrets not in git
- [ ] Rotation procedure exists
- [ ] Access is restricted
