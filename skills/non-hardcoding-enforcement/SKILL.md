---
name: non-hardcoding-enforcement
description: Meta-skill for detecting and preventing hardcoded values. Covers configuration externalization, environment variables, and constant extraction. Use when reviewing code for hardcoded values.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, hardcoding, configuration, best-practices]
---

# Non-Hardcoding Enforcement

## When to use this skill

Use when reviewing or generating code to prevent hardcoded values.

## Instructions

### Step 1: Identify Hardcoded Values

| Bad | Good |
|-----|------|
| `"localhost:5432"` | `process.env.DATABASE_URL` |
| `"sk_live_xxx"` | `process.env.STRIPE_KEY` |
| `3600` | `SESSION_DURATION` constant |
| `"https://api.example.com"` | `config.apiUrl` |

### Step 2: Externalize Configuration

```typescript
// config.ts
export const config = {
  database: {
    url: process.env.DATABASE_URL!,
    poolSize: parseInt(process.env.DB_POOL_SIZE || '10')
  },
  api: {
    port: parseInt(process.env.PORT || '3000'),
    baseUrl: process.env.API_BASE_URL!
  }
} as const;
```

### Step 3: Use Named Constants

```typescript
// constants.ts
export const AUTH = {
  SESSION_DURATION: 30 * 24 * 60 * 60, // 30 days
  TOKEN_EXPIRY: 60 * 60,                // 1 hour
  MAX_LOGIN_ATTEMPTS: 5
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100
} as const;
```

## Detection Checklist

- [ ] No URLs hardcoded
- [ ] No API keys or secrets
- [ ] No magic numbers
- [ ] No environment-specific values
- [ ] Timeouts use constants

## Success Criteria

- [ ] All secrets in environment variables
- [ ] Magic numbers replaced with constants
- [ ] Configuration centralized
- [ ] No environment-specific hardcoding
