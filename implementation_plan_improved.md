# Agent Skills System - Implementation Plan (IMPROVED)

## Goal

Generate a complete, production-grade agent skill system following the Agent Skills open standard (https://agentskills.io). The system will contain **~120-150 skills** covering backend, frontend, infrastructure, security, decision matrices, meta-capabilities, and integrations.

---

## Critical Adjustments from Original Plan

### ❌ ISSUES WITH ORIGINAL PLAN

1. **❌ Nested Directory Structure**: Agent Skills standard does NOT support nested directories
   - Original: `.agent/skills/backend/fastify-api-design/`
   - **Problem**: Skills MUST be flat in the skills directory
   
2. **❌ Overly Complex Initial Scope**: 120 skills is ambitious but manageable
   - Need better prioritization
   - Some skills can be combined
   
3. **❌ Missing Skill Naming Convention**: Need consistent prefixes for discoverability

4. **❌ Batch Size Too Small**: 3 skills per batch = 40 batches (inefficient)

### ✅ CORRECTED APPROACH

1. **✅ Flat Directory Structure** (per Agent Skills spec)
2. **✅ Optimized Skill Count** (~100 core skills + expansions)
3. **✅ Consistent Naming Conventions** (framework-capability pattern)
4. **✅ Larger Batches** (10-15 skills per batch = ~8 batches)

---

## Corrected Directory Structure

### Agent Skills Standard Requirement

```
d:\workspace\.agent\skills\
├── fastify-api-design/
│   ├── SKILL.md
│   ├── scripts/
│   ├── references/
│   └── assets/
├── express-api-design/
│   └── SKILL.md
├── hono-edge-apis/
│   ├── SKILL.md
│   └── references/
├── nextjs-15-app-router/
│   └── SKILL.md
├── backend-framework-selection/
│   └── SKILL.md
└── ... (100+ more skills, all at root level)
```

**KEY POINT**: All skills are **siblings in the same directory**, NOT nested in subdirectories.

---

## Skill Naming Convention Strategy

### Naming Patterns

Use consistent prefixes for discoverability and organization:

```yaml
# Backend Framework Skills
fastify-*                 # Fastify-specific
express-*                 # Express-specific  
hono-*                    # Hono-specific
nodejs-*                  # Node.js runtime
bun-*                     # Bun runtime

# Frontend Framework Skills
react-*                   # Core React patterns
nextjs-*                  # Next.js-specific
react-vite-*              # React + Vite patterns

# Database & ORM Skills
postgres-*                # PostgreSQL-specific
neon-*                    # Neon-specific
sqlite-*                  # SQLite-specific
turso-*                   # Turso-specific
drizzle-*                 # Drizzle ORM
prisma-*                  # Prisma ORM
redis-*                   # Redis patterns
upstash-*                 # Upstash Redis

# Auth Provider Skills
clerk-*                   # Clerk auth
authjs-*                  # Auth.js (NextAuth)
supabase-auth-*           # Supabase Auth
firebase-auth-*           # Firebase Auth
better-auth-*             # Better-Auth

# API Protocol Skills
rest-*                    # REST API patterns
trpc-*                    # tRPC patterns
graphql-*                 # GraphQL patterns
grpc-*                    # gRPC patterns
websocket-*               # WebSocket patterns

# State Management Skills
zustand-*                 # Zustand patterns
tanstack-query-*          # TanStack Query
jotai-*                   # Jotai patterns

# Deployment Platform Skills
vercel-*                  # Vercel deployment
cloudflare-*              # Cloudflare Workers/Pages
aws-*                     # AWS services
k8s-*                     # Kubernetes
docker-*                  # Docker containers
fly-*                     # Fly.io
railway-*                 # Railway

# Security Skills
jwt-*                     # JWT implementation
oauth-*                   # OAuth flows
security-*                # General security
cors-*                    # CORS configuration
csrf-*                    # CSRF protection
rate-limit-*              # Rate limiting

# Testing Skills
vitest-*                  # Vitest testing
playwright-*              # Playwright E2E
msw-*                     # MSW mocking

# Animation & 3D Skills
framer-motion-*           # Framer Motion
threejs-*                 # Three.js
react-spring-*            # React Spring
gsap-*                    # GSAP

# Monitoring & Observability Skills
prometheus-*              # Prometheus metrics
grafana-*                 # Grafana dashboards
sentry-*                  # Sentry error tracking
datadog-*                 # Datadog observability
axiom-*                   # Axiom logging
pino-*                    # Pino logging
winston-*                 # Winston logging

# CI/CD Skills
github-actions-*          # GitHub Actions
gitlab-ci-*               # GitLab CI

# Build Tool Skills
vite-*                    # Vite bundler
turbo-*                   # Turborepo

# Validation Skills
zod-*                     # Zod validation

# Decision Matrix Skills (no prefix, standalone)
backend-framework-selection
orm-selection-strategy
auth-provider-selection
deployment-platform-selection
database-selection
api-protocol-selection
state-management-selection
runtime-selection

# Meta-Capability Skills (no prefix, standalone)
requirements-decomposition
constraint-validation
assumption-detection
edge-case-enumeration
invariant-enforcement
design-consistency-check
schema-contract-validation
production-readiness-gate
completeness-check
ambiguity-rejection
```

---

## Optimized Skill Inventory (~100 Core Skills)

### Backend Skills (30 skills)

#### Framework Skills
1. `fastify-api-design`
2. `fastify-plugins-lifecycle`
3. `fastify-schema-validation`
4. `fastify-error-handling`
5. `express-api-design`
6. `express-middleware-patterns`
7. `express-error-handling`
8. `hono-edge-apis`
9. `hono-multi-runtime`
10. `hono-middleware-patterns`

#### Runtime Skills
11. `nodejs-performance-tuning`
12. `nodejs-event-loop`
13. `bun-optimization`
14. `bun-native-typescript`

#### Database Skills
15. `postgres-schema-design`
16. `postgres-query-optimization`
17. `postgres-indexing-strategies`
18. `neon-serverless-postgres`
19. `sqlite-wal-mode`
20. `turso-edge-replication`
21. `redis-caching-patterns`
22. `upstash-serverless-redis`

#### ORM Skills
23. `drizzle-sql-first-patterns`
24. `drizzle-edge-optimization`
25. `drizzle-query-building`
26. `prisma-schema-first-design`
27. `prisma-migrations`
28. `prisma-client-patterns`

#### Background & Realtime
29. `background-jobs-bullmq`
30. `websocket-real-time`

### Frontend Skills (25 skills)

#### React Core
31. `react-19-server-components`
32. `react-19-hooks-patterns`
33. `react-19-concurrent-features`
34. `react-composition-patterns`

#### Next.js
35. `nextjs-15-app-router`
36. `nextjs-15-server-actions`
37. `nextjs-15-data-fetching`
38. `nextjs-15-metadata-seo`
39. `nextjs-15-image-optimization`

#### State Management
40. `zustand-global-state`
41. `tanstack-query-server-state`
42. `tanstack-query-mutations`
43. `tanstack-query-optimistic-updates`
44. `jotai-atomic-state`

#### Validation & Types
45. `zod-schema-validation`
46. `zod-form-validation`
47. `typescript-advanced-patterns`

#### Styling
48. `tailwind-css-patterns`
49. `tailwind-design-tokens`

#### Animation & 3D
50. `framer-motion-animations`
51. `framer-motion-layout-animations`
52. `threejs-react-integration`
53. `threejs-memory-management`

#### Performance
54. `frontend-performance-optimization`
55. `core-web-vitals-optimization`

### API Protocol Skills (10 skills)

56. `rest-api-design`
57. `rest-api-versioning`
58. `trpc-end-to-end-types`
59. `trpc-monorepo-setup`
60. `graphql-schema-design`
61. `graphql-resolver-optimization`
62. `grpc-microservices-rpc`
63. `websocket-production-patterns`
64. `websocket-scaling`
65. `api-error-handling-standards`

### Authentication Skills (10 skills)

66. `clerk-integration`
67. `clerk-webhooks`
68. `authjs-providers-setup`
69. `authjs-session-strategies`
70. `supabase-auth-row-level-security`
71. `firebase-auth-integration`
72. `better-auth-custom-flows`
73. `jwt-implementation`
74. `oauth-pkce-flow`
75. `mfa-implementation`

### Deployment & Infrastructure Skills (15 skills)

76. `vercel-nextjs-deployment`
77. `vercel-edge-functions`
78. `cloudflare-workers-deployment`
79. `cloudflare-pages-deployment`
80. `fly-global-deployment`
81. `railway-deployment`
82. `docker-multi-stage-builds`
83. `k8s-deployment-manifests`
84. `k8s-scaling-strategies`
85. `aws-lambda-deployment`
86. `aws-ecs-deployment`
87. `github-actions-workflows`
88. `github-actions-caching`
89. `gitlab-ci-pipelines`
90. `blue-green-deployment`

### Security Skills (12 skills)

91. `jwt-security-best-practices`
92. `oauth2-authorization-code-flow`
93. `oauth2-client-credentials`
94. `openid-connect-implementation`
95. `rate-limiting-strategies`
96. `rate-limiting-distributed`
97. `cors-configuration`
98. `csrf-protection`
99. `security-headers-helmet`
100. `sql-injection-prevention`
101. `xss-protection`
102. `content-security-policy`

### Testing Skills (8 skills)

103. `vitest-unit-testing`
104. `vitest-integration-testing`
105. `playwright-e2e-testing`
106. `playwright-component-testing`
107. `msw-api-mocking`
108. `testing-library-patterns`
109. `test-coverage-strategies`
110. `e2e-ci-integration`

### Monitoring & Observability Skills (10 skills)

111. `prometheus-metrics-collection`
112. `grafana-dashboards`
113. `sentry-error-tracking`
114. `sentry-performance-monitoring`
115. `datadog-full-stack-observability`
116. `axiom-serverless-logging`
117. `pino-structured-logging`
118. `winston-logging-patterns`
119. `distributed-tracing`
120. `alert-design-on-call`

### Decision Matrix Skills (8 skills)

121. `backend-framework-selection`
122. `orm-selection-strategy`
123. `auth-provider-selection`
124. `deployment-platform-selection`
125. `database-selection`
126. `api-protocol-selection`
127. `state-management-selection`
128. `runtime-selection`

### Meta-Capability Skills (15 skills)

129. `requirements-decomposition`
130. `constraint-validation`
131. `assumption-detection`
132. `edge-case-enumeration`
133. `invariant-enforcement`
134. `design-consistency-check`
135. `schema-contract-validation`
136. `api-surface-audit`
137. `production-readiness-gate`
138. `completeness-check`
139. `ambiguity-rejection`
140. `modularity-enforcement`
141. `performance-pressure-testing`
142. `security-boundary-validation`
143. `observability-coverage-audit`

### Integration Skills (7 skills)

144. `nextjs-trpc-integration`
145. `nextjs-prisma-integration`
146. `hono-drizzle-edge-integration`
147. `react-tanstack-query-integration`
148. `fastify-prisma-integration`
149. `express-drizzle-integration`
150. `vercel-neon-integration`

**TOTAL: 150 skills**

---

## Revised Execution Plan

### Batch Strategy

- **Batch Size**: 10-15 skills per batch
- **Total Batches**: ~10-12 batches
- **Review Cadence**: After each batch completion

### Batch 1: Core Backend Frameworks (12 skills) - PRIORITY
**Why First**: Foundation for all backend development

1. `fastify-api-design`
2. `fastify-plugins-lifecycle`
3. `fastify-error-handling`
4. `express-api-design`
5. `express-middleware-patterns`
6. `express-error-handling`
7. `hono-edge-apis`
8. `hono-multi-runtime`
9. `nodejs-performance-tuning`
10. `bun-optimization`
11. `backend-framework-selection` (Decision matrix)
12. `runtime-selection` (Decision matrix)

**Estimated Time**: 2-3 hours
**Output**: 12 complete skills with SKILL.md files

---

### Batch 2: Database & ORM (14 skills)
**Why Second**: Data layer is critical infrastructure

13. `postgres-schema-design`
14. `postgres-query-optimization`
15. `neon-serverless-postgres`
16. `sqlite-wal-mode`
17. `turso-edge-replication`
18. `redis-caching-patterns`
19. `upstash-serverless-redis`
20. `drizzle-sql-first-patterns`
21. `drizzle-edge-optimization`
22. `prisma-schema-first-design`
23. `prisma-migrations`
24. `orm-selection-strategy` (Decision matrix)
25. `database-selection` (Decision matrix)
26. `schema-contract-validation` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 3: Authentication & Security (15 skills)
**Why Third**: Security is foundational

27. `clerk-integration`
28. `authjs-providers-setup`
29. `supabase-auth-row-level-security`
30. `firebase-auth-integration`
31. `better-auth-custom-flows`
32. `jwt-implementation`
33. `oauth-pkce-flow`
34. `mfa-implementation`
35. `auth-provider-selection` (Decision matrix)
36. `rate-limiting-strategies`
37. `cors-configuration`
38. `csrf-protection`
39. `security-headers-helmet`
40. `xss-protection`
41. `security-boundary-validation` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 4: Frontend Core (15 skills)
**Why Fourth**: UI layer requires backend foundation

42. `react-19-server-components`
43. `react-19-hooks-patterns`
44. `nextjs-15-app-router`
45. `nextjs-15-server-actions`
46. `nextjs-15-data-fetching`
47. `zustand-global-state`
48. `tanstack-query-server-state`
49. `tanstack-query-optimistic-updates`
50. `zod-schema-validation`
51. `zod-form-validation`
52. `tailwind-css-patterns`
53. `state-management-selection` (Decision matrix)
54. `frontend-performance-optimization`
55. `core-web-vitals-optimization`
56. `design-consistency-check` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 5: API Protocols & Integration (15 skills)
**Why Fifth**: Connect frontend and backend

57. `rest-api-design`
58. `rest-api-versioning`
59. `trpc-end-to-end-types`
60. `trpc-monorepo-setup`
61. `graphql-schema-design`
62. `websocket-production-patterns`
63. `api-protocol-selection` (Decision matrix)
64. `api-error-handling-standards`
65. `nextjs-trpc-integration` (Integration)
66. `nextjs-prisma-integration` (Integration)
67. `hono-drizzle-edge-integration` (Integration)
68. `react-tanstack-query-integration` (Integration)
69. `fastify-prisma-integration` (Integration)
70. `api-surface-audit` (Meta)
71. `completeness-check` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 6: Deployment & Infrastructure (15 skills)
**Why Sixth**: Production deployment patterns

72. `vercel-nextjs-deployment`
73. `vercel-edge-functions`
74. `cloudflare-workers-deployment`
75. `fly-global-deployment`
76. `railway-deployment`
77. `docker-multi-stage-builds`
78. `k8s-deployment-manifests`
79. `aws-lambda-deployment`
80. `github-actions-workflows`
81. `gitlab-ci-pipelines`
82. `blue-green-deployment`
83. `deployment-platform-selection` (Decision matrix)
84. `vercel-neon-integration` (Integration)
85. `modularity-enforcement` (Meta)
86. `production-readiness-gate` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 7: Monitoring & Observability (12 skills)
**Why Seventh**: Production operations

87. `prometheus-metrics-collection`
88. `grafana-dashboards`
89. `sentry-error-tracking`
90. `sentry-performance-monitoring`
91. `datadog-full-stack-observability`
92. `axiom-serverless-logging`
93. `pino-structured-logging`
94. `winston-logging-patterns`
95. `distributed-tracing`
96. `alert-design-on-call`
97. `observability-coverage-audit` (Meta)
98. `performance-pressure-testing` (Meta)

**Estimated Time**: 2 hours

---

### Batch 8: Testing (8 skills)
**Why Eighth**: Quality assurance patterns

99. `vitest-unit-testing`
100. `vitest-integration-testing`
101. `playwright-e2e-testing`
102. `playwright-component-testing`
103. `msw-api-mocking`
104. `testing-library-patterns`
105. `test-coverage-strategies`
106. `e2e-ci-integration`

**Estimated Time**: 1.5 hours

---

### Batch 9: Animation & 3D (10 skills)
**Why Ninth**: Specialized visual features

107. `framer-motion-animations`
108. `framer-motion-layout-animations`
109. `threejs-react-integration`
110. `threejs-memory-management`
111. `react-spring-physics-animations`
112. `gsap-timeline-animations`
113. `animation-performance-safeguards`
114. `motion-accessibility`
115. `gpu-pressure-analysis` (Meta)
116. `render-loop-governance` (Meta)

**Estimated Time**: 1.5 hours

---

### Batch 10: Remaining Backend & Meta Skills (15 skills)
**Why Tenth**: Complete remaining coverage

117. `background-jobs-bullmq`
118. `websocket-real-time`
119. `websocket-scaling`
120. `grpc-microservices-rpc`
121. `graphql-resolver-optimization`
122. `oauth2-authorization-code-flow`
123. `openid-connect-implementation`
124. `sql-injection-prevention`
125. `content-security-policy`
126. `requirements-decomposition` (Meta)
127. `constraint-validation` (Meta)
128. `assumption-detection` (Meta)
129. `edge-case-enumeration` (Meta)
130. `invariant-enforcement` (Meta)
131. `ambiguity-rejection` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 11: Advanced Frontend & TypeScript (10 skills)
**Why Eleventh**: Advanced patterns

132. `react-19-concurrent-features`
133. `react-composition-patterns`
134. `nextjs-15-metadata-seo`
135. `nextjs-15-image-optimization`
136. `jotai-atomic-state`
137. `typescript-advanced-patterns`
138. `tailwind-design-tokens`
139. `k8s-scaling-strategies`
140. `aws-ecs-deployment`
141. `github-actions-caching`

**Estimated Time**: 1.5-2 hours

---

### Batch 12: Final Polish & Advanced Security (10 skills)
**Why Last**: Complete the system

142. `fastify-schema-validation`
143. `hono-middleware-patterns`
144. `postgres-indexing-strategies`
145. `drizzle-query-building`
146. `prisma-client-patterns`
147. `clerk-webhooks`
148. `authjs-session-strategies`
149. `express-drizzle-integration` (Integration)
150. `cloudflare-pages-deployment`
151. `rate-limiting-distributed`

**Estimated Time**: 1.5-2 hours

---

## Skill Template (Standardized)

Each SKILL.md follows this structure:

```yaml
---
name: skill-name-here
description: [100-300 char description with keywords for agent matching. Include what it does AND when to use it.]
license: Apache-2.0
compatibility: Designed for Claude Code. Requires [specific tools/packages/runtime].
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: [fastify|express|hono|nextjs|react|etc]
  category: [backend|frontend|infrastructure|security|meta|decision]
  runtime: [nodejs|bun|edge|multi]
  platform: [vercel|cloudflare|aws|k8s|multi]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# [Skill Display Name]

## When to use this skill

[2-3 sentences on trigger conditions and use cases]

## Prerequisites

- [Tool 1] (version)
- [Tool 2] (version)
- [Package dependencies]
- [Environment requirements]

## Instructions

### Step 1: [Action Name]

[Detailed procedural instructions with code examples]

```language
# Code example
```

### Step 2: [Action Name]

[Continue with clear steps]

### Step 3: [Action Name]

[Additional steps as needed]

## Examples

### Example 1: [Common Scenario]

**Input:**
```language
# Input code/config
```

**Output:**
```language
# Expected output
```

**Explanation:** [Why this works]

### Example 2: [Edge Case Scenario]

[Additional example]

## Edge Cases

### Case 1: [Error Condition]

**Scenario:** [When this happens]
**Handling:** [How to resolve]
**Prevention:** [How to avoid]

### Case 2: [Another Edge Case]

[Additional cases]

## Troubleshooting

### Issue: [Common Problem]

**Symptom:** [What user sees]
**Cause:** [Why it happens]
**Solution:** [How to fix]

### Issue: [Another Problem]

[Additional issues]

## Best Practices

- **Practice 1**: [Production recommendation with rationale]
- **Practice 2**: [Another best practice]
- **Practice 3**: [Security/performance consideration]
- **Practice 4**: [Scalability consideration]

## Success Criteria

- [ ] [Verification item 1]
- [ ] [Verification item 2]
- [ ] [Performance benchmark met]
- [ ] [Security requirements satisfied]
- [ ] [Error handling validated]

## References

- [Official Documentation](https://example.com)
- [Best Practice Guide](references/REFERENCE.md)
- [Helper Scripts](scripts/)
```

---

## Quality Standards

### All Skills Must:

1. **No Placeholders**: Every section must have real, production-grade content
2. **Concrete Examples**: At least 2 code examples per skill
3. **Error Handling**: Explicit edge cases and troubleshooting
4. **Production Focus**: Security, performance, scalability considerations
5. **Verifiable**: Success criteria must be testable

### What Makes a "Complete" Skill:

- ✅ Valid YAML frontmatter with all required fields
- ✅ 500-1500 words of instructional content
- ✅ At least 2 concrete code examples
- ✅ Edge case documentation
- ✅ Troubleshooting section
- ✅ Best practices (3-5 items)
- ✅ Success criteria checklist
- ✅ References to official docs

---

## Validation Process

### Manual Validation (Per Batch)

After each batch, I will:

1. **Structure Check**:
   - ✅ Directory name matches skill name
   - ✅ SKILL.md exists with valid YAML
   - ✅ All required frontmatter fields present
   - ✅ Name follows conventions (lowercase, hyphens, max 64 chars)

2. **Content Quality Check**:
   - ✅ No placeholder text (no "TODO", "[Add content here]")
   - ✅ Examples are concrete and runnable
   - ✅ Success criteria are specific and verifiable
   - ✅ References link to real resources

3. **Consistency Check**:
   - ✅ Framework-specific skills don't overlap
   - ✅ Naming follows established patterns
   - ✅ Metadata categories are correct

### Automated Validation (Optional)

If you have Node.js/npm available:
```bash
npm install -g @agentskills/skills-ref
skills-ref validate d:\workspace\.agent\skills
```

---

## Questions for User (Please Answer)

### 1. Scope Confirmation
**Question**: Should I proceed with all 150 skills, or would you prefer a smaller initial set?

**Options**:
- A) Generate all 150 skills (12 batches, ~20-25 hours total)
- B) Start with first 50 critical skills (4 batches, ~8-10 hours)
- C) Custom selection (you specify which batches)

**Recommendation**: Option B (first 50 skills) covers all critical paths

---

### 2. Batch Size & Review Cadence
**Question**: How should I present batches for your review?

**Options**:
- A) Generate full batch, then present summary (faster, less interactive)
- B) Generate 3-5 skills at a time, show samples, get approval (slower, more control)
- C) Generate full batch, show 2-3 sample skills for spot-check

**Recommendation**: Option C (batch with spot-checks)

---

### 3. Reference Depth
**Question**: Should skills include separate reference files?

**Options**:
- A) Keep SKILL.md self-contained (faster, simpler)
- B) Create `references/REFERENCE.md` for complex skills (deeper, follows standard)
- C) Hybrid: references only for skills that need >1000 words

**Recommendation**: Option C (hybrid approach)

---

### 4. Script Generation
**Question**: Should I generate helper scripts?

**Options**:
- A) No scripts, instructions only (faster)
- B) Scripts for automation-heavy skills only (balanced)
- C) Scripts for all applicable skills (comprehensive)

**Recommendation**: Option B (scripts where they add value)

---

### 5. Starting Priority
**Question**: Should I start with Batch 1 (Backend Frameworks)?

**Options**:
- A) Yes, start with Batch 1 (Backend Frameworks)
- B) Start with different batch (specify which)
- C) Start with decision matrix skills first (foundation for choosing tech)

**Recommendation**: Option A (Backend Frameworks are foundation)

---

## Ready to Proceed

Upon your approval of:
1. Scope (all 150 or subset)
2. Batch presentation style
3. Reference file depth
4. Script generation approach
5. Starting batch

I will:
1. Create the `.agent/skills/` directory structure
2. Generate Batch 1 (12 backend framework skills)
3. Present batch summary + 2-3 sample skills for review
4. Await approval before Batch 2
5. Continue until complete

---

## Estimated Timeline

**If generating all 150 skills:**
- **Batch 1-4** (First 50 skills): 8-10 hours
- **Batch 5-8** (Next 50 skills): 8-10 hours  
- **Batch 9-12** (Final 50 skills): 8-10 hours
- **Total**: 24-30 hours (spread across multiple sessions)

**If generating first 50 critical skills:**
- **Batch 1-4**: 8-10 hours (can be done in 2-3 sessions)

---

## Next Steps

Please respond with:
1. Your answers to the 5 questions above
2. Any specific skills you want prioritized or excluded
3. Confirmation to proceed

I'll then begin generating the skills according to your preferences.
