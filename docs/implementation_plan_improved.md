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

## Optimized Skill Inventory (~162 Core Skills)

### AI Agent Foundation & MCP Skills (12 skills)

#### Agent Architecture
1. `agent-single-vs-multi-patterns`
2. `agent-orchestration-strategies`
3. `agent-memory-vector-stores`
4. `agent-tool-error-handling`

#### MCP (Model Context Protocol)
5. `mcp-server-setup-typescript`
6. `mcp-tool-definition-schema`
7. `mcp-resource-templating`
8. `mcp-client-integration`

#### LLM Integration
9. `llm-system-prompt-design`
10. `llm-context-window-management`
11. `agent-to-agent-negotiation`
12. `agent-protocol-selection`

---

### Backend Skills (30 skills)

#### Framework Skills
13. `fastify-api-design`
14. `fastify-plugins-lifecycle`
15. `fastify-schema-validation`
16. `fastify-error-handling`
17. `express-api-design`
18. `express-middleware-patterns`
19. `express-error-handling`
20. `hono-edge-apis`
21. `hono-multi-runtime`
22. `hono-middleware-patterns`


#### Runtime Skills
23. `nodejs-performance-tuning`
24. `nodejs-event-loop`
25. `bun-optimization`
26. `bun-native-typescript`

#### Database Skills
27. `postgres-schema-design`
28. `postgres-query-optimization`
29. `postgres-indexing-strategies`
30. `neon-serverless-postgres`
31. `sqlite-wal-mode`
32. `turso-edge-replication`
33. `redis-caching-patterns`
34. `upstash-serverless-redis`

#### ORM Skills
35. `drizzle-sql-first-patterns`
36. `drizzle-edge-optimization`
37. `drizzle-query-building`
38. `prisma-schema-first-design`
39. `prisma-migrations`
40. `prisma-client-patterns`
41. `prisma-schema-optim` - Database modeling and index management

#### Background & Realtime
41. `background-jobs-bullmq`
42. `websocket-real-time`

### Frontend Skills (25 skills)

#### React Core
43. `react-19-server-components`
44. `react-19-hooks-patterns`
45. `react-19-concurrent-features`
46. `react-composition-patterns`
47. `react-useeffect-master` - Managing side effects and cleanups
48. `react-rendering-perf` - Preventing unnecessary re-renders
49. `react-context-patterns` - When to use Context vs Composition
50. `react-custom-hooks` - Standardizing logic extraction
51. `react-19-compiler` - Optimizing for the new React compiler

#### Next.js
47. `nextjs-15-app-router`
48. `nextjs-15-server-actions`
49. `nextjs-15-data-fetching`
50. `nextjs-15-metadata-seo`
51. `nextjs-15-image-optimization`

#### State Management
52. `zustand-global-state`
53. `tanstack-query-server-state`
54. `tanstack-query-mutations`
55. `tanstack-query-optimistic-updates`
56. `jotai-atomic-state`

#### Validation & Types
57. `zod-schema-validation`
58. `zod-form-validation`
59. `typescript-advanced-patterns`
60. `typescript-strict-types` - Advanced generics and avoiding any

#### Styling
61. `tailwind-css-patterns`
62. `tailwind-design-tokens`
63. `tailwind-design-system` - Enforcing brand-specific utility classes

#### Animation & 3D
62. `framer-motion-animations`
63. `framer-motion-layout-animations`
64. `threejs-react-integration`
65. `threejs-memory-management`

#### Performance
66. `frontend-performance-optimization`
67. `core-web-vitals-optimization`

### API Protocol Skills (10 skills)

68. `rest-api-design`
69. `rest-api-versioning`
70. `trpc-end-to-end-types`
71. `trpc-monorepo-setup`
72. `graphql-schema-design`
73. `graphql-resolver-optimization`
74. `grpc-microservices-rpc`
75. `websocket-production-patterns`
76. `websocket-scaling`
77. `api-error-handling-standards`

### Authentication Skills (10 skills)

78. `clerk-integration`
79. `clerk-webhooks`
80. `authjs-providers-setup`
81. `authjs-session-strategies`
82. `supabase-auth-row-level-security`
83. `firebase-auth-integration`
84. `better-auth-custom-flows`
85. `jwt-implementation`
86. `oauth-pkce-flow`
87. `mfa-implementation`
88. `auth-jwt-flows` - Secure implementation of JWT and refresh tokens

### Deployment & Infrastructure Skills (15 skills)

88. `vercel-nextjs-deployment`
89. `vercel-edge-functions`
90. `cloudflare-workers-deployment`
91. `cloudflare-pages-deployment`
92. `fly-global-deployment`
93. `railway-deployment`
94. `docker-multi-stage-builds`
95. `k8s-deployment-manifests`
96. `k8s-scaling-strategies`
97. `aws-lambda-deployment`
98. `aws-ecs-deployment`
99. `github-actions-workflows`
100. `github-actions-caching`
101. `gitlab-ci-pipelines`
102. `blue-green-deployment`
103. `serverless-function-limits` - Cold start and execution time optimizations
104. `docker-container-security` - Minimizing image size and surface area

### Security Skills (12 skills)

103. `jwt-security-best-practices`
104. `oauth2-authorization-code-flow`
105. `oauth2-client-credentials`
106. `openid-connect-implementation`
107. `rate-limiting-strategies`
108. `rate-limiting-distributed`
109. `cors-configuration`
110. `csrf-protection`
111. `security-headers-helmet`
112. `sql-injection-prevention`
113. `xss-protection`
114. `content-security-policy`

### Testing Skills (8 skills)

115. `vitest-unit-testing`
116. `vitest-integration-testing`
117. `playwright-e2e-testing`
118. `playwright-component-testing`
119. `msw-api-mocking`
120. `testing-library-patterns`
121. `test-coverage-strategies`
122. `e2e-ci-integration`
123. `playwright-e2e-expert` - Writing resilient browser tests

### Monitoring & Observability Skills (10 skills)

123. `prometheus-metrics-collection`
124. `grafana-dashboards`
125. `sentry-error-tracking`
126. `sentry-performance-monitoring`
127. `datadog-full-stack-observability`
128. `axiom-serverless-logging`
129. `pino-structured-logging`
130. `winston-logging-patterns`
131. `distributed-tracing`
132. `alert-design-on-call`

### Decision Matrix Skills (8 skills)

133. `backend-framework-selection`
134. `orm-selection-strategy`
135. `auth-provider-selection`
136. `deployment-platform-selection`
137. `database-selection`
138. `api-protocol-selection`
139. `state-management-selection`
140. `runtime-selection`

### Meta-Capability Skills (15 skills)

141. `requirements-decomposition`
142. `constraint-validation`
143. `assumption-detection`
144. `edge-case-enumeration`
145. `invariant-enforcement`
146. `design-consistency-check`
147. `schema-contract-validation`
148. `api-surface-audit`
149. `production-readiness-gate`
150. `completeness-check`
151. `ambiguity-rejection`
152. `modularity-enforcement`
153. `performance-pressure-testing`
154. `security-boundary-validation`
155. `observability-coverage-audit`

### Integration Skills (7 skills)

156. `nextjs-trpc-integration`
157. `nextjs-prisma-integration`
158. `hono-drizzle-edge-integration`
159. `react-tanstack-query-integration`
160. `fastify-prisma-integration`
161. `express-drizzle-integration`
162. `vercel-neon-integration`

### Team Workflow Skills (3 skills)

163. `git-conventional-commits` - Enforcing standardized commit messages
164. `pr-reviewer-checklist` - Automating the first pass of code reviews
165. `jsdoc-standard-docs` - Ensuring high-quality inline documentation

**TOTAL: 177 skills**

---

## Revised Execution Plan

### Batch Strategy

- **Batch Size**: 10-15 skills per batch
- **Total Batches**: 13 batches
- **Review Cadence**: After each batch completion

### Batch 0: AI Agent Foundation & MCP (12 skills) - NEW PRIORITY
**Why First**: Foundation for all AI agent capabilities and MCP integrations

1. `agent-single-vs-multi-patterns`
2. `agent-orchestration-strategies`
3. `agent-memory-vector-stores`
4. `agent-tool-error-handling`
5. `mcp-server-setup-typescript`
6. `mcp-tool-definition-schema`
7. `mcp-resource-templating`
8. `mcp-client-integration`
9. `llm-system-prompt-design`
10. `llm-context-window-management`
11. `agent-to-agent-negotiation`
12. `agent-protocol-selection` (Decision matrix)

**Estimated Time**: 2-3 hours
**Output**: 12 complete skills with SKILL.md files

---

### Batch 1: Core Backend Frameworks (12 skills)
**Why Second**: Foundation for all backend development

13. `fastify-api-design`
14. `fastify-plugins-lifecycle`
15. `fastify-error-handling`
16. `express-api-design`
17. `express-middleware-patterns`
18. `express-error-handling`
19. `hono-edge-apis`
20. `hono-multi-runtime`
21. `nodejs-performance-tuning`
22. `bun-optimization`
23. `backend-framework-selection` (Decision matrix)
24. `runtime-selection` (Decision matrix)

**Estimated Time**: 2-3 hours
**Output**: 12 complete skills with SKILL.md files

---


### Batch 2: Database & ORM (14 skills)
**Why Second**: Data layer is critical infrastructure

25. `postgres-schema-design`
26. `postgres-query-optimization`
27. `neon-serverless-postgres`
28. `sqlite-wal-mode`
29. `turso-edge-replication`
30. `redis-caching-patterns`
31. `upstash-serverless-redis`
32. `drizzle-sql-first-patterns`
33. `drizzle-edge-optimization`
34. `prisma-schema-first-design`
35. `prisma-migrations`
36. `orm-selection-strategy` (Decision matrix)
37. `database-selection` (Decision matrix)
38. `schema-contract-validation` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 3: Authentication & Security (15 skills)
**Why Third**: Security is foundational

39. `clerk-integration`
40. `authjs-providers-setup`
41. `supabase-auth-row-level-security`
42. `firebase-auth-integration`
43. `better-auth-custom-flows`
44. `jwt-implementation`
45. `oauth-pkce-flow`
46. `mfa-implementation`
47. `auth-provider-selection` (Decision matrix)
48. `rate-limiting-strategies`
49. `cors-configuration`
50. `csrf-protection`
51. `security-headers-helmet`
52. `xss-protection`
53. `security-boundary-validation` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 4: Frontend Core (15 skills)
**Why Fourth**: UI layer requires backend foundation

54. `react-19-server-components`
55. `react-19-hooks-patterns`
56. `nextjs-15-app-router`
57. `nextjs-15-server-actions`
58. `nextjs-15-data-fetching`
59. `zustand-global-state`
60. `tanstack-query-server-state`
61. `tanstack-query-optimistic-updates`
62. `zod-schema-validation`
63. `zod-form-validation`
64. `tailwind-css-patterns`
65. `state-management-selection` (Decision matrix)
66. `frontend-performance-optimization`
67. `core-web-vitals-optimization`
68. `design-consistency-check` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 5: API Protocols & Integration (15 skills)
**Why Fifth**: Connect frontend and backend

69. `rest-api-design`
70. `rest-api-versioning`
71. `trpc-end-to-end-types`
72. `trpc-monorepo-setup`
73. `graphql-schema-design`
74. `websocket-production-patterns`
75. `api-protocol-selection` (Decision matrix)
76. `api-error-handling-standards`
77. `nextjs-trpc-integration` (Integration)
78. `nextjs-prisma-integration` (Integration)
79. `hono-drizzle-edge-integration` (Integration)
80. `react-tanstack-query-integration` (Integration)
81. `fastify-prisma-integration` (Integration)
82. `api-surface-audit` (Meta)
83. `completeness-check` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 6: Deployment & Infrastructure (15 skills)
**Why Sixth**: Production deployment patterns

84. `vercel-nextjs-deployment`
85. `vercel-edge-functions`
86. `cloudflare-workers-deployment`
87. `fly-global-deployment`
88. `railway-deployment`
89. `docker-multi-stage-builds`
90. `k8s-deployment-manifests`
91. `aws-lambda-deployment`
92. `github-actions-workflows`
93. `gitlab-ci-pipelines`
94. `blue-green-deployment`
95. `deployment-platform-selection` (Decision matrix)
96. `vercel-neon-integration` (Integration)
97. `modularity-enforcement` (Meta)
98. `production-readiness-gate` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 7: Monitoring & Observability (12 skills)
**Why Seventh**: Production operations

99. `prometheus-metrics-collection`
100. `grafana-dashboards`
101. `sentry-error-tracking`
102. `sentry-performance-monitoring`
103. `datadog-full-stack-observability`
104. `axiom-serverless-logging`
105. `pino-structured-logging`
106. `winston-logging-patterns`
107. `distributed-tracing`
108. `alert-design-on-call`
109. `observability-coverage-audit` (Meta)
110. `performance-pressure-testing` (Meta)

**Estimated Time**: 2 hours

---

### Batch 8: Testing (8 skills)
**Why Eighth**: Quality assurance patterns

111. `vitest-unit-testing`
112. `vitest-integration-testing`
113. `playwright-e2e-testing`
114. `playwright-component-testing`
115. `msw-api-mocking`
116. `testing-library-patterns`
117. `test-coverage-strategies`
118. `e2e-ci-integration`

**Estimated Time**: 1.5 hours

---

### Batch 9: Animation & 3D (10 skills)
**Why Ninth**: Specialized visual features

119. `framer-motion-animations`
120. `framer-motion-layout-animations`
121. `threejs-react-integration`
122. `threejs-memory-management`
123. `react-spring-physics-animations`
124. `gsap-timeline-animations`
125. `animation-performance-safeguards`
126. `motion-accessibility`
127. `gpu-pressure-analysis` (Meta)
128. `render-loop-governance` (Meta)

**Estimated Time**: 1.5 hours

---

### Batch 10: Remaining Backend & Meta Skills (15 skills)
**Why Tenth**: Complete remaining coverage

129. `background-jobs-bullmq`
130. `websocket-real-time`
131. `websocket-scaling`
132. `grpc-microservices-rpc`
133. `graphql-resolver-optimization`
134. `oauth2-authorization-code-flow`
135. `openid-connect-implementation`
136. `sql-injection-prevention`
137. `content-security-policy`
138. `requirements-decomposition` (Meta)
139. `constraint-validation` (Meta)
140. `assumption-detection` (Meta)
141. `edge-case-enumeration` (Meta)
142. `invariant-enforcement` (Meta)
143. `ambiguity-rejection` (Meta)

**Estimated Time**: 2-3 hours

---

### Batch 11: Advanced Frontend & TypeScript (10 skills)
**Why Eleventh**: Advanced patterns

144. `react-19-concurrent-features`
145. `react-composition-patterns`
146. `nextjs-15-metadata-seo`
147. `nextjs-15-image-optimization`
148. `jotai-atomic-state`
149. `typescript-advanced-patterns`
150. `tailwind-design-tokens`
151. `k8s-scaling-strategies`
152. `aws-ecs-deployment`
153. `github-actions-caching`
154. `react-useeffect-master`

**Estimated Time**: 1.5-2 hours

---

### Batch 12: Final Polish & Advanced Security (10 skills)
**Why Last**: Complete the system

155. `fastify-schema-validation`
156. `hono-middleware-patterns`
157. `postgres-indexing-strategies`
158. `drizzle-query-building`
159. `prisma-client-patterns`
160. `clerk-webhooks`
161. `authjs-session-strategies`
162. `express-drizzle-integration` (Integration)
163. `cloudflare-pages-deployment`
164. `rate-limiting-distributed`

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

---

## Code Refactor Guidelines

When performing code refactoring, follow these best practices and leverage the appropriate skills from `.agent/skills/`.

### Refactoring Best Practices

1. **Measure Before Optimizing** - Always profile and identify bottlenecks before refactoring for performance
2. **Preserve Behavior** - Refactoring should not change functionality; ensure tests pass before and after
3. **Small Incremental Changes** - Make small, focused changes that can be reviewed and tested independently
4. **Maintain Type Safety** - Never regress on type safety; use strict TypeScript throughout
5. **Document Decisions** - Record why refactoring was done for future maintainers
6. **Follow Single Responsibility** - Each module/function should have one clear purpose
7. **Eliminate Duplication** - DRY (Don't Repeat Yourself) - extract shared logic into utilities
8. **Improve Naming** - Use clear, descriptive names for variables, functions, and classes
9. **Reduce Complexity** - Break down complex functions; aim for functions under 50 lines
10. **Add JSDoc Comments** - All refactored functions must have proper JSDoc documentation

### Skills for Code Refactoring

#### Architecture & Modularity Skills

| Skill | Purpose |
|-------|---------|
| `modularity-enforcement` | Module boundary validation, circular dependency detection |
| `design-consistency-check` | Design pattern validation |
| `completeness-check` | Implementation completeness verification |
| `best-practice-alignment` | Pattern validation, code quality standards |
| `conflict-resolution` | Resolving conflicts between patterns |

#### Code Quality & Patterns Skills

| Skill | Purpose |
|-------|---------|
| `deprecated-pattern-detection` | Legacy code identification, migration recommendations |
| `react-composition-patterns` | Component composition, compound components, render props |
| `react-rendering-perf` | Preventing unnecessary re-renders, memo, useMemo, useCallback |
| `react-context-patterns` | When to use Context vs Composition |
| `react-custom-hooks` | Logic extraction and standardization |
| `react-19-compiler` | Optimizing for the new React compiler |
| `react-useeffect-master` | Managing side effects and cleanups |

#### TypeScript & Type Safety Skills

| Skill | Purpose |
|-------|---------|
| `typescript-advanced-patterns` | Generics, conditional types, mapped types |
| `typescript-strict-types` | Avoiding any, branded types, discriminated unions |
| `zod-schema-validation` | Runtime type validation |

#### Performance Optimization Skills

| Skill | Purpose |
|-------|---------|
| `frontend-performance-optimization` | Code splitting, lazy loading, memoization |
| `core-web-vitals-optimization` | LCP, FID, CLS improvements |
| `nodejs-performance-tuning` | Event loop, memory, clustering optimization |
| `nodejs-event-loop` | Understanding async behavior and blocking prevention |
| `postgres-query-optimization` | Query analysis, index optimization |
| `postgres-indexing-strategies` | Index design for performance |

#### Testing & Quality Assurance Skills

| Skill | Purpose |
|-------|---------|
| `vitest-unit-testing` | Unit test patterns |
| `vitest-integration-testing` | Integration test patterns |
| `testing-library-patterns` | User-centric component testing |
| `test-coverage-strategies` | Coverage metrics and improvement |
| `msw-api-mocking` | API mocking for tests |
| `playwright-e2e-testing` | End-to-end testing |

#### Review & Audit Skills

| Skill | Purpose |
|-------|---------|
| `pr-reviewer-checklist` | Standardized code review checklists |
| `api-surface-audit` | API consistency and design standards |
| `security-boundary-validation` | Security architecture review |
| `observability-coverage-audit` | Metrics, logging, tracing completeness |
| `production-readiness-gate` | Pre-deployment validation |
| `self-review-loop` | Self-reviewing generated code |

#### Documentation Skills

| Skill | Purpose |
|-------|---------|
| `jsdoc-standard-docs` | Inline documentation standards |
| `git-conventional-commits` | Standardized commit messages |

#### Meta-Skills for Refactoring

| Skill | Purpose |
|-------|---------|
| `ambiguity-rejection` | Identifying unclear requirements |
| `non-hardcoding-enforcement` | Detecting hardcoded values |
| `anti-placeholder-detection` | Eliminating placeholder code |
| `stack-version-awareness` | Validating technology versions |
| `ecosystem-compatibility-check` | Library compatibility validation |
| `regeneration-on-failure` | Handling failures and retries |

### Refactoring Checklist

```markdown
## Pre-Refactor
- [ ] Tests exist and pass for current implementation
- [ ] Profiling data collected (if performance-related)
- [ ] Scope clearly defined
- [ ] Related skills reviewed from .agent/skills/

## During Refactor
- [ ] Changes are incremental and focused
- [ ] Type safety maintained or improved
- [ ] No functionality changes
- [ ] JSDoc comments added/updated
- [ ] Named exports used (export const X)
- [ ] No hardcoded values introduced

## Post-Refactor
- [ ] All existing tests pass
- [ ] New tests added for new code paths
- [ ] No circular dependencies introduced
- [ ] Code review completed
- [ ] Documentation updated
- [ ] Commits follow conventional format
```
