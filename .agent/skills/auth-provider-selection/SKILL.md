---
name: auth-provider-selection
description: Decision matrix for selecting authentication providers (Clerk, Auth.js, Supabase Auth, Firebase Auth, Better-Auth). Helps choose the right auth solution based on project requirements, budget, and technical constraints.
license: Apache-2.0
compatibility: Designed for Claude Code.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: decision
  runtime: multi
  platform: multi
  tags: [authentication, decision-matrix, provider-selection]
allowed-tools: Read Write
---

# Auth Provider Selection

## When to use this skill

Use this skill when choosing an authentication provider for a new project or migrating from an existing solution.

**Trigger Keywords**: which auth, authentication provider, Clerk vs Auth.js, choose auth, authentication decision

---

## Decision Matrix

| Criteria | Clerk | Auth.js | Supabase Auth | Firebase Auth | Better-Auth |
|----------|-------|---------|---------------|---------------|-------------|
| **Self-Hosted** | No | Yes | Partial | No | Yes |
| **Pricing** | Usage-based | Free | Free tier | Free tier | Free |
| **UI Components** | Excellent | None | Basic | Moderate | None |
| **SSO/Enterprise** | Included | DIY | DIY | DIY | DIY |
| **MFA Built-in** | Yes | Plugin | Yes | Yes | Plugin |
| **Learning Curve** | Low | Medium | Medium | Medium | Medium |
| **Customization** | Limited | Full | Moderate | Moderate | Full |

---

## Decision Flow

```
START
  |
  v
Need managed service with pre-built UI?
  |
  +--YES--> Budget for usage-based pricing?
  |           |
  |           +--YES--> Use CLERK
  |           +--NO--> Use Firebase Auth (free tier)
  |
  +--NO--> Using Supabase for database?
            |
            +--YES--> Use SUPABASE AUTH
            +--NO--> Need full control?
                      |
                      +--YES--> Using Next.js?
                      |           |
                      |           +--YES--> Use AUTH.JS
                      |           +--NO--> Use BETTER-AUTH
                      |
                      +--NO--> Use FIREBASE AUTH
```

---

## Provider Recommendations

### Choose Clerk When:
- Need pre-built, polished auth UI
- Require enterprise SSO (SAML, OIDC)
- Want minimal implementation time
- Can afford usage-based pricing
- Need built-in MFA and organization features

### Choose Auth.js When:
- Building Next.js applications
- Need self-hosted solution
- Want OAuth provider flexibility
- Prefer database-backed sessions
- Cost is a primary concern

### Choose Supabase Auth When:
- Already using Supabase for database
- Need Row Level Security integration
- Want simple email/OAuth auth
- Building realtime applications
- Prefer PostgreSQL ecosystem

### Choose Firebase Auth When:
- Using Google Cloud ecosystem
- Building mobile-first applications
- Need phone authentication
- Want anonymous auth with upgrade path
- Using Firestore or Realtime Database

### Choose Better-Auth When:
- Need maximum flexibility
- Building multi-framework applications
- Want lightweight solution
- Need custom auth flows
- Prefer TypeScript-first libraries

---

## Migration Considerations

| From | To | Difficulty | Notes |
|------|-----|------------|-------|
| Custom JWT | Any | Medium | Map user IDs |
| Firebase | Auth.js | Medium | Export users |
| Auth.js | Clerk | Easy | Use migrations |
| Clerk | Auth.js | Medium | Export not easy |

---

## Cost Comparison (Estimated)

| Provider | Free Tier | 10K MAU | 100K MAU |
|----------|-----------|---------|----------|
| Clerk | 10K MAU | Free | ~$99/mo |
| Auth.js | Unlimited | $0 | $0 |
| Supabase | 50K MAU | Free | ~$25/mo |
| Firebase | 50K/mo | Free | ~$6/mo |
| Better-Auth | Unlimited | $0 | $0 |

---

## Success Criteria

- [ ] Provider matches hosting requirements
- [ ] Budget aligns with expected usage
- [ ] Required features are supported
- [ ] Integration complexity is acceptable

---

## References

- [Clerk](https://clerk.com)
- [Auth.js](https://authjs.dev)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Firebase Auth](https://firebase.google.com/docs/auth)
- [Better-Auth](https://www.better-auth.com)
