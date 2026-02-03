### AI AGENT — STRICT INSTRUCTION SET

**Objective: Define and generate a complete, production-grade skill system for an AI agent using the Agent Skills open standard.**

---

#### ⚠️ CRITICAL: READ IMPLEMENTATION PLANNING REQUIREMENTS FIRST

**Before generating any skills, you MUST:**

1. **Read the IMPLEMENTATION PLANNING REQUIREMENTS section** (located near the end of this document)
2. **Create a complete implementation plan** that addresses all 8 common planning mistakes
3. **Get user approval** of the plan before generating any skills
4. **Verify the plan** against the validation checklist
5. **Do NOT edit existing SKILL.md files without explicit user approval**
   - Existing skills are immutable unless user requests changes
   - If you identify needed improvements, document them and ask for approval first
   - Improvements should enhance existing content (add examples, clarify instructions, expand edge cases)
   - NEVER rewrite entire skills without approval
   - Adding NEW skills is always allowed per the approved plan
6. **Every skill MUST include ALL required sections with production-grade content**
   - Always use latest best practices for each technology. If needed use **Context7** MCP or **Google Search** to find the latest best practices.
   - **CRITICAL**: See OUTPUT-FORMAT.md for complete examples and detailed formatting guidelines.
   - Complete "When to use this skill" section with specific trigger conditions
   - Comprehensive "Prerequisites" with exact versions and setup steps
   - Detailed "Instructions" with step-by-step procedures and code examples
   - Minimum 2 concrete "Examples" with real inputs/outputs
   - Minimum 2 documented "Edge Cases" with handling strategies
   - Complete "Troubleshooting" section with common issues and solutions
   - Minimum 3 "Best Practices" with rationale and production recommendations
   - Specific "Success Criteria" checklist (minimum 4 verifiable items)
   - Valid "References" to official documentation and additional resources

**Common Fatal Mistakes to Avoid:**
- ❌ Using nested directory structure (MUST be flat)
- ❌ Small batch sizes (MUST be 10-15 skills per batch)
- ❌ Generic skill names without technology prefixes
- ❌ Underestimating skill count (need ~120-150 skills minimum)
- ❌ Random skill ordering (MUST follow dependency order)
- ❌ Missing standardized template definition
- ❌ No validation criteria defined
- ❌ Unclear review process
- ❌ Missing required sections in skills
- ❌ Placeholder content or incomplete examples

**Correct Process:**
1. Create implementation plan following the template
2. Show flat directory structure (all skills as siblings)
3. Define naming conventions with prefixes
4. List all ~120-150 skills organized by technology
5. Group into 10-15 skill batches with dependency ordering
6. Define complete skill template with ALL sections
7. Define validation criteria
8. Get user approval
9. THEN generate skills in approved batches

**Do NOT skip directly to skill generation. The implementation plan is mandatory.**

---

#### ROLE

Act as a **Senior AI Platform Architect** responsible for defining **agent skills** that enable end-to-end development, maintenance, and evolution of a modern web application.

**First Task**: Create an implementation plan following the IMPLEMENTATION PLANNING REQUIREMENTS section.

**Second Task**: After plan approval, generate skills according to the approved plan.

---

#### TECHNOLOGY STACK (FIXED, NON-NEGOTIABLE)

**Used in different application architectures - must be treated as separate architectural targets, not interchangeable abstractions.**

**These are the SUPPORTED tools and technologies for which skills MUST be created. Each represents a distinct architectural target requiring dedicated skills.**

##### AI Agent Foundation & MCP
* Agent Architecture Patterns (Single vs Multi-agent)
* MCP Server Setup (TypeScript)
* MCP Tool Definition Schema
* MCP Resource Templating
* LLM System Prompt Design
* LLM Context Window Management
* Agent Memory Vector Stores
* Agent Tool Error Handling
* Agent-to-Agent Negotiation (A2A Protocol)
* Agent Protocol Selection (Decision Matrix)

##### RUNTIME ENVIRONMENTS
* Node.js (Traditional production runtime)
* Bun (High-performance TypeScript runtime, development optimization)

##### BACKEND FRAMEWORKS
* **Fastify** (Node.js monoliths, JSON-heavy APIs, plugin architecture)
* **Express** (Traditional middleware patterns, legacy compatibility)
* **Hono** (Edge/serverless, multi-runtime, Cloudflare Workers, Vercel Edge, minimal bundle)

##### FRONTEND FRAMEWORKS
* React 19 + Vite + TypeScript (SPA, component libraries)
* React 19 + Next.js 15 + TypeScript (SSR, SSG, Server Components, App Router)

##### STATE MANAGEMENT
* Zustand (Lightweight global client state)
* TanStack Query / React Query (Server state, caching, synchronization)
* Jotai (Atomic state management)

##### DATABASES
* **PostgreSQL** (Traditional OLTP, complex relational)
* **Neon** (Serverless Postgres, branching, edge-compatible)
* **SQLite (WAL Mode)** (Embedded, local-first)
* **Turso** (Edge SQLite, global replication)
* **Redis** (Traditional caching, sessions, pub/sub)
* **Upstash Redis** (Serverless Redis, edge-compatible)

##### ORM & QUERY BUILDERS
* **Drizzle** (SQL-first, edge/serverless optimized, minimal bundle, performance-critical)
* **Prisma** (Schema-first, developer experience, migrations, complex models, team collaboration)

##### AUTHENTICATION
* **Clerk** (Managed auth, pre-built UI components, MFA, SSO)
* **Auth.js (NextAuth v5)** (Open-source, Next.js integration, self-hosted)
* **Supabase Auth** (Supabase ecosystem, row-level security)
* **Firebase Auth** (Google ecosystem, mobile-first)
* **Better-Auth** (Lightweight, flexible, custom flows)

##### API PROTOCOLS
* **REST** (Public APIs, third-party integrations, standard CRUD)
* **tRPC** (End-to-end type safety, monorepo, no codegen)
* **GraphQL** (Complex data fetching, flexible queries, multiple clients)
* **WebSockets** (Real-time bidirectional, wss in production)
* **gRPC** (Microservices RPC, high performance, polyglot)

##### VALIDATION & TYPE SAFETY
* Zod (Runtime type validation, schema definition)
* TypeScript (Compile-time type safety)

##### SECURITY
* JWT, OAuth 2.0, OpenID Connect, SSO, MFA
* Rate Limiting, IP Blocking, API Key Management
* CORS, CSRF Protection, Helmet.js
* Content Security Policy (CSP)
* SQL Injection Prevention, XSS Protection

##### MONITORING & OBSERVABILITY
* **Prometheus + Grafana** (Metrics, self-hosted)
* **Sentry** (Error tracking, performance monitoring, session replay)
* **Datadog** (Full-stack observability, APM)
* **Axiom** (Serverless-native logging, analytics)

##### LOGGING
* **ELK Stack** (Elasticsearch, Logstash, Kibana - self-hosted)
* **Graylog** (Centralized logging, alerting)
* **Papertrail** (Managed log aggregation)
* **Pino** (High-performance structured logging for Node.js)
* **Winston** (Flexible logging library)

##### CI/CD
* GitHub Actions (GitHub-native, workflows)
* GitLab CI (GitLab-native, pipelines)
* Jenkins (Self-hosted, extensible)

##### DEPLOYMENT PLATFORMS
* **Traditional:**
  - Docker + Kubernetes (Container orchestration, self-hosted)
  - AWS (EC2, ECS, Lambda, extensive services)
  - GCP (Compute Engine, Cloud Run, Cloud Functions)
  - Azure (Virtual Machines, Container Apps, Functions)
  - DigitalOcean (Droplets, App Platform, simple infrastructure)
  - Linode (Compute instances, managed services)
  - Vultr (Cloud compute, global availability)

* **Modern/Edge:**
  - Vercel (Next.js optimized, edge functions, zero config)
  - Cloudflare Workers (Edge compute, global network)
  - Fly.io (Global distribution, near-user deployment)
  - Railway (Simple deployment, managed databases)
  - Render (Zero-config deployment, auto-scaling)

##### STORAGE
* **Object Storage:**
  - S3 (AWS, industry standard)
  - Google Cloud Storage (GCP integration)
  - Azure Blob Storage (Azure ecosystem)
  - Cloudflare R2 (S3-compatible, zero egress fees)

* **Edge Storage:**
  - Cloudflare KV (Edge key-value)
  - Cloudflare Durable Objects (Edge state)

##### CDN
* Cloudflare (Global edge network, DDoS protection)
* Akamai (Enterprise CDN, security)
* Fastly (Real-time CDN, edge compute)
* Vercel Edge Network (Integrated with Vercel)

##### INTEGRATIONS
* Supabase (Postgres, Auth, Storage, Realtime)
* Firebase (Auth, Firestore, Cloud Functions, Hosting)

##### ANALYTICS
* Google Analytics (Web analytics, user tracking)
* Mixpanel (Product analytics, user behavior)
* Amplitude (Product intelligence, funnels)
* PostHog (Open-source, feature flags, session replay)

##### ANIMATIONS & VISUAL
* **Framer Motion** (React animations, layout, gestures)
* **Three.js** (WebGL 3D graphics, scenes, materials)
* **React Spring** (Physics-based animations)
* **GSAP** (High-performance timeline animations)

##### TESTING
* **Vitest** (Unit tests, integration tests, Vite-native)
* **Playwright** (End-to-end testing, cross-browser)
* **Cypress** (E2E testing, component testing)
* **MSW** (Mock Service Worker, API mocking)
* **Testing Library** (React Testing Library, user-centric tests)

##### BUILD TOOLS
* **Vite** (Fast bundling, HMR, optimized builds)
* **Turbo** (Monorepo build system, task caching)
* **Webpack** (Legacy bundling, extensive ecosystem)
* **esbuild** (Ultra-fast JavaScript bundler)

##### PACKAGE MANAGERS
* npm (Default Node.js package manager)
* pnpm (Fast, disk-efficient, monorepo-friendly)
* yarn (Workspaces, plug'n'play)
* bun (All-in-one toolkit, fastest installs)

##### ARCHITECTURAL PATTERNS
* Modular Monolith
* Microservices
* Service-Oriented Architecture (SOA)
* Edge-First Architecture
* Jamstack
* Event-Driven Architecture

##### ENVIRONMENT PHILOSOPHY
* **Production-First:** All skills assume production requirements
* **Type-Safe:** TypeScript everywhere, runtime validation with Zod
* **Performance-Aware:** Edge optimization, bundle size, Core Web Vitals
* **Security-Default:** Secure by default, least privilege
* **Observable:** Logging, monitoring, tracing built-in
* **Resilient:** Error handling, retries, circuit breakers, graceful degradation

---

#### AGENT SKILLS OPEN STANDARD

**CRITICAL:** Follow the Agent Skills open standard specification as defined at https://agentskills.io/specification

The Agent Skills format was originally developed by Anthropic, released as an open standard, and has been adopted by a growing number of agent products including:
- GitHub Copilot (VS Code, CLI, coding agent)
- OpenAI (ChatGPT, Codex)
- Cursor
- OpenCode
- Amp
- Letta
- goose

The standard is open to contributions from the broader ecosystem and is maintained at https://github.com/agentskills/agentskills

**Key Standard Requirements:**
1. Skills are directories containing at minimum a `SKILL.md` file
2. `SKILL.md` must contain YAML frontmatter followed by Markdown content
3. Progressive disclosure: metadata → instructions → resources
4. Portable across all Agent Skills-compatible platforms

---

#### SKILL SYSTEM GOAL

Design a **skill taxonomy and capability contract** for an AI agent such that:

* Each skill is **independent, composable, and replaceable**
* Skills map directly to real engineering responsibilities
* No skill overlaps ambiguously with another
* Skills follow the Agent Skills open standard for maximum portability
* Skills are organized strictly under domain categories

---

#### REQUIRED OUTPUT STRUCTURE (AGENT SKILLS STANDARD)

Produce **only** the following structure conforming to the Agent Skills specification:

```
.agent/skills/
├── skill-name-1/
│   ├── SKILL.md           # Required: YAML frontmatter + Markdown body
│   ├── scripts/           # Optional: executable helpers
│   ├── references/        # Optional: additional documentation
│   └── assets/            # Optional: templates, images, data files
├── skill-name-2/
│   └── SKILL.md
└── skill-name-3/
    ├── SKILL.md
    ├── scripts/
    │   └── helper.py
    └── references/
        └── REFERENCE.md
```

**Directory Naming Rules:**
* Skill directory name MUST match the `name` field in SKILL.md
* Names must be 1-64 characters
* Lowercase letters, numbers, and hyphens only
* Must not start or end with hyphen
* Must not contain consecutive hyphens

---

#### SKILL.MD FILE FORMAT (MANDATORY - AGENT SKILLS STANDARD)

Each `SKILL.md` file **must** follow this exact structure with ALL sections completed:

**IMPORTANT**: See OUTPUT-FORMAT.md for complete examples and detailed formatting guidelines.

```yaml
---
name: skill-name
description: A clear description of what this skill does and when to use it. Include specific keywords that help agents identify relevant tasks. (100-1024 characters)
license: Apache-2.0
compatibility: Designed for Claude Code (or similar products). Requires [specific tools, packages, runtime]. (Max 500 characters if included)
metadata:
  author: organization-name
  version: "1.0.0"
  framework: [fastify|express|hono|nextjs|react-vite|drizzle|prisma|etc]
  category: [backend|frontend|infrastructure|security|meta|decision]
  runtime: [nodejs|bun|edge|multi]
  platform: [vercel|cloudflare|aws|k8s|multi]
  tags: [relevant, searchable, keywords]
allowed-tools: Bash(git:*) Bash(npm:*) Read Write
---

# [Skill Display Name]

## When to use this skill

**REQUIRED - This section is critical for skill discovery and must be comprehensive.**

**Minimum Requirements:**
- 150-300 words explaining trigger conditions
- 5+ specific use case scenarios
- List of keyword triggers for skill discovery
- Clear boundaries (when NOT to use)
- References to related/complementary skills

**Must Include:**
- **Primary Use Case**: [Main scenario when this skill is needed]
- **Trigger Keywords**: [List of terms/phrases that should activate this skill]
- **Applicable Situations**: 
  - [Situation 1]
  - [Situation 2]
  - [Situation 3+]
- **Related Skills**: [Reference complementary skills]
- **When NOT to use**: [Clarify boundaries and exceptions]

## Prerequisites

**REQUIRED - Must list ALL dependencies with specific versions.**

### Required Tools
- [Tool 1] (version X.Y.Z or higher)
- [Tool 2] (version X.Y.Z)

### Required Packages
```bash
# Installation commands with exact versions
npm install [package]@[version]
```

### Environment Requirements
- Operating System: [Requirements]
- Runtime: [Node.js 18+, Bun 1.0+, etc.]
- Memory: [Minimum RAM]
- Network: [Access requirements]

### Prior Knowledge
- Understanding of [concept 1]
- Familiarity with [concept 2]

### Setup Steps
1. [Setup step 1]
2. [Setup step 2]
3. [Verification step]

## Instructions

**REQUIRED - Minimum 3 detailed steps with code examples.**

### Step 1: [Action Name]

[Detailed explanation of what this step accomplishes]

```[language]
# Code example with comments
[actual runnable code]
```

**Expected Output:**
```
[What the output should look like]
```

**Why this step**: [Rationale]

### Step 2: [Action Name]

[Continue with clear, detailed steps]

```[language]
[code example]
```

### Step 3: [Action Name]

[Minimum 3 steps required]

### Step 4: Verification

[How to verify the implementation works]

```bash
# Verification commands
[commands to run]
```

## Examples

**REQUIRED - Minimum 2 complete, runnable examples.**

### Example 1: [Common Scenario]

**Scenario**: [Describe the specific use case]

**Input:**
```[language]
// Complete, copy-paste-ready code
[full example code with context]
```

**Expected Output:**
```
[Exact output user should see]
```

**Explanation**: 
[Step-by-step breakdown of what's happening]

**Why this works**: [Technical rationale]

### Example 2: [Advanced Scenario]

**Scenario**: [More complex real-world use case]

**Input:**
```[language]
// Production-ready example
[advanced example code]
```

**Expected Output:**
```
[Output with more detail]
```

**Explanation**: [How this differs from basic example and why]

**Production Considerations**: 
- [Consideration 1]
- [Consideration 2]

## Edge Cases

**REQUIRED - Minimum 2 documented edge cases with handling.**

### Case 1: [Error Condition]

**Scenario**: [When/why this happens]

**Symptoms**:
- [Symptom 1]
- [Symptom 2]

**Handling Strategy**:
```[language]
// Code to handle this case
[error handling code]
```

**Prevention**:
- [Prevention tip 1]
- [Prevention tip 2]

### Case 2: [Performance/Security Issue]

**Scenario**: [Conditions that trigger this]

**Root Cause**: [Why this happens]

**Resolution**:
```[language]
// Solution code
[solution]
```

## Troubleshooting

**REQUIRED - Minimum 3 common issues with solutions.**

### Issue 1: [Common Problem]

**Symptom**: 
```
[Error message or behavior]
```

**Possible Causes**:
1. [Cause 1]
2. [Cause 2]

**Solution**:
```[language]
// Fix code or command
[solution]
```

**Verification**: [How to confirm it's fixed]

### Issue 2: [Another Problem]

[Similar structure for additional issues]

### Issue 3: [Performance Problem]

[Similar structure]

## Best Practices

**REQUIRED - Minimum 3 production-grade recommendations with rationale.**

### 1. [Practice Name]

**Why**: [Rationale - security, maintainability, scalability]

**How**:
```[language]
// Good example
[best practice code]
```

**Anti-pattern to avoid**:
```[language]
// Bad example - DO NOT DO THIS
[what not to do]
```

**Production Impact**: [Real-world benefit]

### 2. [Practice Name]

[Similar structure for additional practices]

### 3. [Practice Name]

[Similar structure]

## Success Criteria

**REQUIRED - Minimum 4 verifiable items.**

**Functional Requirements:**
- [ ] [Functional check 1 - testable]
- [ ] [Functional check 2 - measurable]
- [ ] [Functional check 3 - specific]
- [ ] [Functional check 4 - verifiable]

**Non-Functional Requirements:**
- [ ] Performance: [Specific metric]
- [ ] Security: [Security standard]
- [ ] Reliability: [Uptime/error rate]

**Code Quality:**
- [ ] Tests pass: [Coverage requirement]
- [ ] Linting passes: [Standards]
- [ ] Type checking passes: [Requirements]

**Validation Commands:**
```bash
# Run these to verify success
[test command 1]
[verification command]
```

## References

**REQUIRED - Links to official documentation and resources.**

### Official Documentation
- [Technology Name Official Docs](https://...)
- [Framework Documentation](https://...)

### Additional Reading
- [Best Practices Guide](https://...)
- [Tutorial Series](https://...)

### Related Skills
- [Related Skill 1](../related-skill-1/SKILL.md)
- [Integration Skill](../integration-skill/SKILL.md)

### Extended Documentation
- [Detailed Reference](references/REFERENCE.md)
- [Advanced Patterns](references/ADVANCED.md)

### Helper Resources
- [Helper Scripts](scripts/)
- [Configuration Templates](assets/templates/)

**CRITICAL QUALITY STANDARDS:**

Every section MUST contain:
1. Real, production-grade content (no placeholders)
2. Concrete code examples (runnable and tested)
3. Specific metrics and benchmarks where applicable
4. Clear success criteria (verifiable and measurable)
5. Links to real documentation (not example.com)
6. Framework-specific implementations (no generic abstractions)

**VALIDATION CHECKLIST:**

Before considering a skill complete, verify:
- [ ] "When to use this skill" has 5+ trigger scenarios (150-300 words)
- [ ] "Prerequisites" lists exact versions and setup commands
- [ ] "Instructions" has 3+ detailed steps with code
- [ ] "Examples" has 2+ complete, copy-paste-ready examples
- [ ] "Edge Cases" documents 2+ scenarios with solutions
- [ ] "Troubleshooting" covers 3+ common issues
- [ ] "Best Practices" includes 3+ recommendations with code
- [ ] "Success Criteria" has 4+ verifiable checkboxes
- [ ] "References" links to real official documentation
- [ ] All code examples are syntactically correct
- [ ] No placeholder text (TODO, [Add content], etc.)
- [ ] Framework-specific (not generic/multi-framework)

**See OUTPUT-FORMAT.md for complete examples of each section.**

---

#### FRONTMATTER FIELD REQUIREMENTS

**Required Fields:**

1. **name** (Required)
   - Max 64 characters
   - Lowercase letters, numbers, hyphens only
   - Must not start/end with hyphen
   - Must match parent directory name
   - Example: `pdf-processing`, `api-design`, `auth-jwt`

2. **description** (Required)
   - Max 1024 characters
   - Must describe BOTH what the skill does AND when to use it
   - Include specific keywords for agent matching
   - Good: "Extracts text from PDFs, fills forms, merges documents. Use when working with PDF files or when user mentions document extraction, forms, or PDF manipulation."
   - Bad: "Helps with PDFs."

**Optional Fields:**

3. **license** (Optional)
   - License name or reference to bundled license file
   - Example: `Apache-2.0`, `MIT`, `Proprietary. See LICENSE.txt`

4. **compatibility** (Optional)
   - Max 500 characters
   - Only include if skill has specific environment requirements
   - Indicate intended product, required packages, network needs
   - Example: `Designed for Claude Code. Requires git, docker, jq, and internet access.`

5. **metadata** (Optional)
   - Arbitrary key-value mapping
   - Use unique key names to avoid conflicts
   - Example keys: `author`, `version`, `framework`, `category`, `tags`

6. **allowed-tools** (Optional, Experimental)
   - Space-delimited list of pre-approved tools
   - Example: `Bash(git:*) Bash(npm:*) Read Write`

---

#### MARKDOWN BODY CONTENT GUIDELINES

**Recommended Sections:**
1. When to use this skill (trigger conditions)
2. Prerequisites and dependencies
3. Step-by-step instructions
4. Examples with inputs and outputs
5. Edge cases and error handling
6. Troubleshooting guide
7. Best practices
8. References to additional files

**Best Practices:**
- Keep main SKILL.md under 5000 tokens (approximately 500 lines)
- Move detailed reference material to `references/` directory
- Use progressive disclosure: essential info in SKILL.md, details in references
- Include concrete examples, not abstract descriptions
- Document failure modes explicitly
- Provide verifiable success criteria

---

#### OPTIONAL DIRECTORIES

**scripts/**
- Contains executable code that agents can run
- Must be self-contained or document dependencies clearly
- Include helpful error messages
- Handle edge cases gracefully
- Supported languages: Python, Bash, JavaScript, TypeScript

**references/**
- Contains additional documentation loaded on demand
- Keep files focused and under 500 lines each
- Suggested files:
  - `REFERENCE.md` - Detailed technical reference
  - `FORMS.md` - Form templates or structured data formats
  - `EXAMPLES.md` - Extended examples and use cases
  - Domain-specific files (`database.md`, `security.md`, etc.)

**assets/**
- Contains static resources
- Templates (document templates, config templates)
- Images (diagrams, examples, screenshots)
- Data files (lookup tables, schemas, sample data)

---

#### FILE REFERENCE CONVENTIONS

When referencing other files in SKILL.md:
- Use relative paths from skill root
- Keep references one level deep
- Avoid deeply nested reference chains

Examples:
```
See [the reference guide](references/REFERENCE.md) for details.

Run the extraction script:
python scripts/extract.py

Load configuration template from [assets/config.json](assets/config.json)
```

---

#### PROGRESSIVE DISCLOSURE STRATEGY

Skills must be structured for efficient context usage:

1. **Metadata** (~100 tokens)
   - `name` and `description` fields
   - Loaded at startup for ALL skills
   - Used for skill discovery and matching

2. **Instructions** (< 5000 tokens recommended)
   - Full SKILL.md body content
   - Loaded when skill is activated
   - Core procedural knowledge

3. **Resources** (as needed)
   - Files in `scripts/`, `references/`, `assets/`
   - Loaded only when explicitly referenced or required
   - Detailed technical information

---

#### REQUIRED SKILL COVERAGE

##### BACKEND SKILLS

Skills must fully cover:

* **Fastify API Design** (separate skill from Express and Hono)
  - Lifecycle hooks, plugins, decorators
  - Request/reply handling, schema validation
  - Serialization, performance optimization
  - Fastify-specific ecosystem (fastify-cors, fastify-helmet, etc.)
  
* **Express API Design** (separate skill from Fastify and Hono)
  - Middleware architecture, error middleware
  - Route handling, request/response patterns
  - Express-specific ecosystem (express-validator, helmet, cors)
  - Integration patterns

* **Hono Edge APIs** (separate skill from Fastify and Express)
  - Multi-runtime patterns (Node.js, Bun, Deno, Cloudflare Workers)
  - Edge-specific optimizations, minimal bundle strategies
  - Hono middleware system, context handling
  - Web Standards API (Fetch API, WinterCG compliance)

* **Runtime Optimization**
  - Node.js production optimization
  - Bun-specific performance patterns
  - Runtime selection criteria

* **ORM Strategies**
  - Drizzle for edge/serverless (SQL-first, performance-critical)
  - Prisma for complex models (schema-first, DX-focused)
  - Prisma schema optimization (database modeling and index management)
  - ORM selection decision matrix

* **Authentication & Authorization**
  - Clerk integration (managed, pre-built UI)
  - Auth.js patterns (self-hosted, Next.js)
  - Supabase Auth (RLS, Postgres integration)
  - Firebase Auth (mobile-first, Google ecosystem)
  - Better-Auth (lightweight, custom flows)
  - JWT, OAuth 2.0, OIDC, SSO, MFA implementation
  - Auth JWT flows (secure implementation of JWT and refresh tokens)

* **Database Management**
  - PostgreSQL schema design, optimization
  - Neon serverless patterns, branching workflows
  - SQLite WAL mode, local-first patterns
  - Turso edge replication, global distribution
  - Redis caching strategies, pub/sub
  - Upstash Redis serverless patterns

* **API Protocol Implementation**
  - REST API design, versioning
  - tRPC end-to-end type safety, monorepo setup
  - GraphQL schema design, resolvers, performance
  - WebSocket real-time communication (wss production)
  - gRPC service definition, microservices RPC

* **Query Optimization & Indexing**
  - Index strategies, query planning
  - N+1 query prevention
  - Connection pooling, prepared statements

* **Background Jobs & Queues**
  - Job queue patterns (Bull, BullMQ)
  - Scheduled tasks, cron jobs
  - Worker processes, reliability

* **Real-time & Event Handling**
  - WebSocket architecture, scaling
  - Server-Sent Events (SSE)
  - Event-driven architecture patterns

* **Observability & Logging**
  - Structured logging (Pino, Winston)
  - Metrics collection (Prometheus)
  - Distributed tracing
  - Error tracking (Sentry)
  - Log aggregation (ELK, Axiom)

* **Error Handling & Resilience**
  - Error boundaries, recovery strategies
  - Retry mechanisms, exponential backoff
  - Circuit breakers, fallback patterns
  - Graceful degradation

##### FRONTEND SKILLS

Skills must fully cover:

* **React 19 Architecture**
  - Modern hooks patterns, composition
  - Server Components, RSC patterns
  - Concurrent features, Transitions
  - Custom hooks, advanced patterns
  - useEffect mastery (side effects and cleanups)
  - Rendering performance (preventing unnecessary re-renders)
  - Context patterns (when to use Context vs Composition)
  - Custom hooks standardization (logic extraction)
  - React 19 compiler optimization

* **Next.js 15 Patterns**
  - App Router architecture
  - Server vs Client Components
  - Data fetching strategies
  - Route handlers, middleware
  - Image optimization, font optimization
  - Metadata API, SEO optimization

* **State Management**
  - Zustand for global client state
  - TanStack Query for server state
  - Jotai for atomic state
  - State selection criteria, patterns

* **Data Fetching & Synchronization**
  - TanStack Query patterns (queries, mutations, caching)
  - tRPC integration (type-safe APIs)
  - SWR patterns (stale-while-revalidate)
  - Optimistic updates, background sync

* **Type Safety & Validation**
  - Zod schema definition, validation
  - TypeScript advanced patterns
  - TypeScript strict types (advanced generics, avoiding any)
  - Runtime type checking
  - Form validation strategies

* **Animation Systems**
  - Framer Motion (motion primitives, variants)
  - Layout animations, gesture animations
  - Performance optimization (transform vs layout)
  - Accessibility (prefers-reduced-motion)
  - React Spring (physics-based)
  - GSAP (timeline animations)

* **3D Graphics**
  - Three.js scene architecture
  - React Three Fiber integration
  - Memory management (dispose patterns)
  - Render loop control
  - Camera, lighting, materials
  - Performance optimization (LOD, instancing)

* **Performance Optimization**
  - Code splitting, lazy loading
  - React.memo, useMemo, useCallback
  - Bundle size optimization
  - Core Web Vitals optimization
  - Image optimization strategies

* **Accessibility**
  - ARIA patterns, semantic HTML
  - Keyboard navigation
  - Screen reader compatibility
  - Focus management
  - Color contrast, motion sensitivity

* **Styling & Theming**
  - Tailwind CSS patterns, composition
  - Tailwind design system (enforcing brand-specific utility classes)
  - CSS Modules, scoped styles
  - Design tokens, CSS variables
  - Dynamic theming, dark mode
  - Responsive design patterns

* **Testing**
  - Vitest unit/integration tests
  - Playwright E2E tests
  - Playwright E2E expert (writing resilient browser tests)
  - React Testing Library patterns
  - MSW API mocking
  - Component testing strategies

##### SERVICES & INFRASTRUCTURE SKILLS

Skills must fully cover:

* **Service Communication**
  - REST inter-service patterns
  - gRPC microservices RPC
  - Message queues (Redis, RabbitMQ)
  - Event buses, pub/sub patterns

* **Event-Driven Architecture**
  - Event sourcing patterns
  - CQRS implementation
  - Saga patterns, orchestration
  - Event schema design

* **Integration Patterns**
  - Webhook handling, security
  - Polling strategies, efficiency
  - Streaming data patterns
  - API gateway patterns

* **Configuration & Secrets**
  - Environment variable management
  - Secret vaults (AWS Secrets Manager, HashiCorp Vault)
  - Configuration hierarchy
  - Feature flags, toggles

* **Deployment Strategies**
  - Docker containerization, multi-stage builds
  - Docker container security (minimizing image size and surface area)
  - Kubernetes orchestration, manifests
  - Serverless deployment (AWS Lambda, Vercel Functions)
  - Serverless function limits (cold start and execution time optimizations)
  - Edge deployment (Cloudflare Workers, Vercel Edge)
  - Blue-green deployments
  - Canary releases, rollback strategies

* **Platform-Specific Deployment**
  - Vercel deployment optimization
  - Cloudflare Workers edge patterns
  - Fly.io global distribution
  - Railway managed deployment
  - AWS infrastructure (ECS, Lambda, CloudFront)
  - Traditional VPS (DigitalOcean, Linode, Vultr)

* **CI/CD Pipelines**
  - GitHub Actions workflows
  - GitLab CI pipelines
  - Build optimization, caching
  - Test automation integration
  - Deployment automation

* **Monitoring & Alerting**
  - Prometheus metrics collection
  - Grafana dashboards
  - Sentry error tracking
  - Datadog full-stack observability
  - Alert design, on-call strategies

* **Versioning & Compatibility**
  - API versioning strategies
  - Schema evolution patterns
  - Backward compatibility
  - Deprecation strategies
  - Migration planning

##### SECURITY SKILLS

Skills must fully cover:

* **Authentication Security**
  - JWT implementation, best practices
  - OAuth 2.0 flows, PKCE
  - OpenID Connect integration
  - SSO implementation (SAML, OIDC)
  - MFA patterns, TOTP, WebAuthn

* **Authorization Patterns**
  - RBAC (Role-Based Access Control)
  - ABAC (Attribute-Based Access Control)
  - Permission matrices, policies
  - Row-level security (RLS)

* **API Security**
  - Rate limiting strategies
  - IP blocking, allowlisting
  - API key management, rotation
  - Request signing, HMAC

* **Web Security**
  - CORS configuration, policies
  - CSRF protection, tokens
  - XSS prevention, sanitization
  - SQL injection prevention
  - Content Security Policy (CSP)
  - Security headers (Helmet.js)

* **Data Security**
  - Encryption at rest, in transit
  - PII handling, masking
  - Data retention policies
  - Secure deletion patterns

##### PERFORMANCE & OPTIMIZATION SKILLS

Skills must fully cover:

* **Frontend Performance**
  - Bundle size optimization
  - Code splitting strategies
  - Lazy loading patterns
  - Image optimization
  - Font optimization
  - Cache strategies

* **Backend Performance**
  - Database query optimization
  - Connection pooling
  - Caching layers (Redis)
  - API response optimization
  - Compression strategies

* **Edge Performance**
  - Edge caching patterns
  - CDN optimization
  - Geographic distribution
  - Cold start optimization

* **Monitoring Performance**
  - Core Web Vitals tracking
  - Real User Monitoring (RUM)
  - Synthetic monitoring
  - Performance budgets

---

#### ARCHITECTURE SEPARATION RULES

**CRITICAL: No Shared Skill Files Between Frameworks or Technologies**

##### 1. FRAMEWORK-SPECIFIC SKILLS REQUIRED

Every distinct technology or framework MUST have dedicated skills:

**Backend Frameworks:**
- Every Fastify capability → separate `fastify-*` skill
- Every Express capability → separate `express-*` skill
- Every Hono capability → separate `hono-*` skill
- No "backend-agnostic" or "framework-neutral" skills

**Frontend Frameworks:**
- React + Vite patterns → `react-vite-*` skills
- Next.js patterns → `nextjs-*` skills
- Shared React patterns → `react-*` skills (only for truly framework-agnostic React)

**ORM/Database:**
- Drizzle patterns → `drizzle-*` skills
- Prisma patterns → `prisma-*` skills
- Database-specific → `postgres-*`, `sqlite-*`, `neon-*`, `turso-*`

**Auth Providers:**
- Clerk → `clerk-*` skills
- Auth.js → `authjs-*` skills
- Supabase Auth → `supabase-auth-*` skills
- Firebase Auth → `firebase-auth-*` skills
- Better-Auth → `better-auth-*` skills

**Deployment Platforms:**
- Vercel → `vercel-*` skills
- Cloudflare → `cloudflare-*` skills
- AWS → `aws-*` skills
- Kubernetes → `k8s-*` skills
- Each platform requires separate deployment skills

##### 2. NO FRAMEWORK-AGNOSTIC ASSUMPTIONS

**Critical Rules:**
- Do NOT abstract Fastify, Express, and Hono into a single mental model
- Respect lifecycle, plugin, middleware, and performance differences
- Document framework-specific idioms explicitly
- Each framework has different:
  - Initialization patterns
  - Middleware/plugin architecture
  - Request/response handling
  - Performance characteristics
  - Ecosystem and tooling

**ORM Differences:**
- Drizzle is SQL-first with minimal abstraction
- Prisma is schema-first with extensive tooling
- They are NOT interchangeable despite solving similar problems

**Runtime Differences:**
- Node.js has mature ecosystem, traditional async patterns
- Bun has native TypeScript, different APIs, performance focus
- Different runtimes require different optimization strategies

##### 3. EXPLICIT DIFFERENCES REQUIRED

- If same capability exists in multiple frameworks, document each separately
- Do NOT reuse wording unless behavior is truly identical
- Highlight framework-specific best practices
- Document migration paths between technologies
- Include performance comparisons where relevant

##### 4. TECHNOLOGY DECISION SKILLS

Create separate decision matrix skills for:
- `backend-framework-selection` (Fastify vs Express vs Hono)
- `orm-selection-strategy` (Drizzle vs Prisma)
- `auth-provider-selection` (Clerk vs Auth.js vs Supabase vs Firebase vs Better-Auth)
- `deployment-platform-selection` (Vercel vs Cloudflare vs AWS vs K8s)
- `database-selection` (Postgres vs Neon vs SQLite vs Turso)
- `api-protocol-selection` (REST vs tRPC vs GraphQL vs gRPC)
- `state-management-selection` (Zustand vs TanStack Query vs Jotai)

##### 5. NAMING CONVENTIONS

**Correct Examples:**
```
✅ FRAMEWORK-SPECIFIC:
  fastify-api-design/
  express-api-design/
  hono-edge-apis/
  
✅ ORM-SPECIFIC:
  drizzle-query-optimization/
  prisma-schema-design/
  
✅ PLATFORM-SPECIFIC:
  vercel-deployment/
  cloudflare-workers-deployment/
  k8s-deployment/
  
✅ AUTH-SPECIFIC:
  clerk-integration/
  authjs-setup/
  supabase-auth-rls/
  
✅ RUNTIME-SPECIFIC:
  nodejs-performance-tuning/
  bun-optimization/
  
✅ API-SPECIFIC:
  rest-api-design/
  trpc-end-to-end-types/
  graphql-schema-design/
```

**Incorrect Examples:**
```
❌ TOO GENERIC:
  api-design/              (Which framework? Fastify/Express/Hono?)
  backend-auth/            (Which auth provider?)
  database-optimization/   (Which database? Which ORM?)
  deployment/              (Which platform?)
  
❌ FRAMEWORK-AGNOSTIC:
  universal-backend/       (No such thing - pick a framework)
  generic-orm/             (Drizzle and Prisma are fundamentally different)
  auth-setup/              (Which provider?)
```

##### 6. CROSS-CUTTING CONCERNS

For truly cross-cutting patterns, create separate skills:
- `logging-structured-json/` (applies to all backends)
- `error-handling-patterns/` (general patterns, then framework-specific implementation)
- `security-headers/` (general security, then framework-specific implementation)

But ALWAYS reference back to framework-specific implementation skills.

##### 7. INTEGRATION SKILLS

When technologies must work together:
- Create integration-specific skills
- Examples:
  - `nextjs-trpc-integration/`
  - `react-tanstack-query/`
  - `hono-drizzle-edge/`
  - `fastify-prisma-api/`
  - `vercel-nextjs-deployment/`

##### 8. RUNTIME & ENVIRONMENT SEPARATION

**Node.js vs Bun:**
- Node.js skills → focus on npm ecosystem, traditional patterns
- Bun skills → focus on performance, native TypeScript, Bun-specific APIs
- Document what works in both vs what's runtime-specific

**Edge vs Traditional:**
- Edge skills → Cloudflare Workers, Vercel Edge, Deno Deploy
- Traditional skills → Node.js servers, Docker, Kubernetes
- Different constraints: cold starts, execution time limits, API availability

##### 9. VALIDATION REQUIREMENT

Every skill MUST include:
```yaml
metadata:
  framework: fastify | express | hono | nextjs | react-vite | ... 
  category: backend | frontend | infrastructure | deployment | ...
  runtime: nodejs | bun | edge | multi
  platform: vercel | cloudflare | aws | k8s | ...
```

This ensures skills are properly categorized and discoverable.

##### 10. ANTI-PATTERNS TO AVOID

**❌ NEVER DO THIS:**
```yaml
# ❌ BAD - Too generic
name: api-authentication
description: Set up authentication for your API

# ❌ BAD - Tries to cover multiple frameworks
name: backend-api-design
description: Design APIs using Fastify or Express or Hono

# ❌ BAD - Framework-agnostic abstraction
name: database-queries
description: Write optimized queries with your ORM
```

**✅ ALWAYS DO THIS:**
```yaml
# ✅ GOOD - Specific framework
name: fastify-jwt-authentication
description: Implement JWT authentication in Fastify APIs using fastify-jwt plugin

# ✅ GOOD - Specific technology
name: drizzle-query-optimization
description: Optimize SQL queries in Drizzle ORM for edge/serverless environments

# ✅ GOOD - Specific platform
name: vercel-nextjs-deployment
description: Deploy Next.js applications to Vercel with edge functions and ISR
```

---

#### SPECIALIZED RULES FOR ANIMATION & 3D SKILLS

**Framer Motion Skills Must Define:**
- Motion primitives (animate, variants, transition)
- Layout vs gesture animations
- Performance safeguards (transform vs layout properties)
- Accessibility considerations (prefers-reduced-motion)
- Integration with React lifecycle

**Three.js Skills Must Define:**
- Scene lifecycle (init, render loop, cleanup)
- Memory management (dispose geometries, materials, textures)
- Render loop control (requestAnimationFrame, performance monitoring)
- Integration with React (useEffect, useRef, cleanup)
- Camera and lighting setup
- Performance optimization (frustum culling, LOD, instancing)

---

#### META-CAPABILITY SKILLS (Cross-Cutting Concerns)

These skills improve output quality, correctness, and reliability:

**1. Reasoning Skills**
- `requirements-decomposition` - Break ambiguous requests into verifiable requirements
- `constraint-validation` - Validate and enforce explicit constraints
- `assumption-detection` - Identify and surface implicit assumptions
- `edge-case-enumeration` - Systematically identify edge cases
- `invariant-enforcement` - Ensure architectural invariants are maintained
- `decision-tradeoff-analysis` - Analyze and document technical tradeoffs

**2. Verification Skills**
- `design-consistency-check` - Validate design consistency across system
- `schema-contract-validation` - Verify API and data contracts
- `api-surface-audit` - Review API design for completeness and safety
- `state-transition-validation` - Verify state machine correctness
- `data-integrity-verification` - Ensure data integrity constraints
- `race-condition-detection` - Identify concurrent access issues

**3. Architecture Quality Skills**
- `modularity-enforcement` - Prevent tight coupling
- `layer-boundary-validation` - Verify architectural layers
- `dependency-direction-audit` - Ensure dependency flow correctness
- `configuration-centralization-check` - Validate configuration management
- `scalability-pressure-testing` - Identify scalability bottlenecks
- `single-source-of-truth-validation` - Ensure data ownership clarity

**4. Performance & Scalability Skills**
- `load-modeling` - Model system behavior under load
- `read-write-pattern-analysis` - Analyze data access patterns
- `fan-out-risk-detection` - Identify exponential scaling risks
- `hot-path-identification` - Identify performance-critical paths
- `memory-pressure-analysis` - Analyze memory usage patterns
- `latency-budget-validation` - Validate performance budgets

**5. Data & Storage Skills**
- `schema-evolution-planning` - Plan for schema changes
- `partitioning-strategy-validation` - Verify data partitioning strategy
- `index-coverage-audit` - Review index coverage
- `data-retention-policy-enforcement` - Enforce retention policies
- `event-vs-state-decision` - Choose between event sourcing and state
- `idempotency-design-validation` - Ensure idempotent operations

**6. UI/UX Quality Skills**
- `design-token-enforcement` - Enforce design system consistency
- `component-reuse-audit` - Prevent component duplication
- `interaction-consistency-check` - Validate interaction patterns
- `accessibility-rule-validation` - Verify accessibility compliance
- `visual-hierarchy-analysis` - Review visual design hierarchy
- `empty-error-loading-state-audit` - Ensure all UI states are handled

**7. Animation & 3D Safety Skills**
- `animation-budget-enforcement` - Enforce animation performance limits
- `layout-vs-transform-validation` - Validate animation property choices
- `motion-reduction-policy` - Respect accessibility motion preferences
- `render-loop-governance` - Control render loop efficiency
- `threejs-memory-leak-detection` - Detect Three.js memory leaks
- `gpu-pressure-analysis` - Analyze GPU usage and optimize

**8. Security Skills**
- `auth-boundary-validation` - Verify authentication boundaries
- `tenant-isolation-audit` - Ensure multi-tenant isolation
- `permission-matrix-verification` - Validate permission model
- `data-exposure-risk-analysis` - Identify data exposure risks
- `rate-limit-policy-validation` - Verify rate limiting strategy
- `secrets-handling-audit` - Review secrets management

**9. Operational Readiness Skills**
- `failure-mode-enumeration` - Document all failure modes
- `graceful-degradation-planning` - Plan degradation strategies
- `rollback-strategy-validation` - Ensure rollback capability
- `observability-coverage-audit` - Verify monitoring coverage
- `alert-signal-design` - Design actionable alerts
- `chaos-scenario-simulation` - Test resilience with chaos engineering

**10. Quality Gates Skills**
- `completeness-check` - Verify output completeness
- `ambiguity-rejection` - Reject ambiguous specifications
- `spec-compliance-validation` - Validate against requirements
- `non-hardcoding-enforcement` - Prevent hardcoded values
- `anti-placeholder-detection` - Detect placeholder content
- `production-readiness-gate` - Verify production readiness

**11. Knowledge Integrity Skills**
- `stack-version-awareness` - Track technology version compatibility
- `deprecated-pattern-detection` - Identify deprecated patterns
- `best-practice-alignment` - Align with current best practices
- `ecosystem-compatibility-check` - Verify ecosystem compatibility

**12. Orchestration Skills**
- `skill-selection-planning` - Plan which skills to use
- `execution-order-optimization` - Optimize skill execution order
- `conflict-resolution` - Resolve conflicting requirements
- `self-review-loop` - Review and improve output
- `regeneration-on-failure` - Retry with different approach

**13. Team Workflow Skills (The "Meta" Skills)**
- `git-conventional-commits` - Enforcing standardized commit messages
- `pr-reviewer-checklist` - Automating the first pass of code reviews
- `jsdoc-standard-docs` - Ensuring high-quality inline documentation

---

#### GLOBAL RULES (APPLY TO ALL SKILLS)

1. **No Omission**
   - Every skill must define scope, inputs, outputs, constraints, and failure handling
   - Document all prerequisites explicitly
   - Include concrete examples, not abstract descriptions

2. **No Hardcoding**
   - All environments, limits, configs, and integrations must be abstracted
   - Use environment variables, configuration files, or parameters
   - Document all configuration options

3. **Single Responsibility**
   - One skill = one domain capability
   - No multi-purpose or vague skills
   - Clear boundaries with other skills

4. **Production-Only Standards**
   - No prototypes, demos, or shortcuts
   - Assume real users, real data, real failures
   - Include monitoring, logging, error handling

5. **Modern Patterns Only**
   - No legacy React patterns (class components, legacy context)
   - No blocking backend flows
   - No tightly coupled services
   - Follow current best practices as of 2025

6. **Composable Execution**
   - Skills must be usable independently or orchestrated together
   - No implicit dependencies on other skills
   - Explicit integration points

7. **Deterministic Output**
   - Each skill must have clearly verifiable outcomes
   - Define success criteria explicitly
   - Provide validation methods

8. **Agent Skills Standard Compliance**
   - Follow YAML frontmatter format exactly
   - Respect character limits (name: 64, description: 1024, compatibility: 500)
   - Use lowercase kebab-case for skill names
   - Validate skills using `skills-ref validate`

---

#### SUCCESS CRITERIA FOR EACH SKILL

Every skill must include a "Success Criteria" section that defines:

1. **Verification Method**
   - How to verify the skill executed correctly
   - Expected outputs and their formats
   - Validation commands or tests

2. **Failure Indicators**
   - What constitutes a failure
   - How to detect failure states
   - Recovery procedures

3. **Quality Gates**
   - Checklist of requirements
   - Non-functional requirements (performance, security, etc.)
   - Compliance requirements

**Example:**
```markdown
## Success Criteria

- [ ] API endpoint responds with 200 status code
- [ ] Response matches OpenAPI schema
- [ ] Response time under 100ms for p95
- [ ] All required fields present in response
- [ ] Input validation rejects malformed requests
- [ ] Error responses include correlation ID
- [ ] Logs contain request/response metadata
```

---

#### IMPLEMENTATION PLANNING REQUIREMENTS

**CRITICAL: Before generating skills, create an implementation plan that avoids common structural mistakes.**

##### COMMON PLANNING MISTAKES TO AVOID

**❌ MISTAKE 1: Nested Directory Structure**

**WRONG:**
```
.agent/skills/
├── backend/
│   ├── fastify-api-design/
│   ├── express-api-design/
│   └── hono-edge-apis/
├── frontend/
│   ├── react-19-architecture/
│   └── nextjs-15-patterns/
└── infrastructure/
    └── vercel-deployment/
```

**CORRECT (Agent Skills Standard):**
```
.agent/skills/
├── fastify-api-design/
├── express-api-design/
├── hono-edge-apis/
├── react-19-architecture/
├── nextjs-15-patterns/
└── vercel-deployment/
```

**Why**: The Agent Skills specification requires all skills to be siblings in a flat directory structure, NOT nested in subdirectories or categories. The skill discovery system expects skills at `.agent/skills/{skill-name}/SKILL.md`, not `.agent/skills/{category}/{skill-name}/SKILL.md`.

**Solution**: Use naming prefixes for organization (e.g., `fastify-*`, `nextjs-*`, `postgres-*`) instead of directory nesting.

---

**❌ MISTAKE 2: Inefficient Batch Sizing**

**WRONG:**
- Batch 1: 3 skills
- Batch 2: 3 skills
- Batch 3: 3 skills
- ... (40+ batches for 120 skills)

**CORRECT:**
- Batch 1: 10-15 skills (related by domain)
- Batch 2: 10-15 skills
- Batch 3: 10-15 skills
- ... (8-12 batches for 120-150 skills)

**Why**: Too many small batches create excessive context switching and review overhead. Grouping related skills into larger batches improves efficiency while maintaining quality control.

**Solution**: Group skills by domain/dependency (e.g., all backend frameworks together, all auth providers together).

---

**❌ MISTAKE 3: Missing Naming Convention Strategy**

**WRONG:**
- `api-design` (too generic, which framework?)
- `database-queries` (which database? which ORM?)
- `auth-setup` (which provider?)
- `deployment` (which platform?)

**CORRECT:**
- `fastify-api-design` (framework-specific)
- `drizzle-query-optimization` (technology-specific)
- `clerk-integration` (provider-specific)
- `vercel-nextjs-deployment` (platform + framework specific)

**Why**: Generic names create ambiguity about which technology the skill applies to. The Agent Skills discovery system relies on clear, specific names for matching user requests to relevant skills.

**Solution**: Always prefix skills with the primary technology/framework/platform they target.

---

**❌ MISTAKE 4: Underestimating Skill Count**

**WRONG:**
- "Let's create 30-40 skills to cover everything"
- Missing critical decision matrix skills
- Missing integration skills
- Missing meta-capability skills

**CORRECT:**
- ~30-40 backend skills (3 frameworks × multiple capabilities)
- ~25-30 frontend skills (React + Next.js patterns)
- ~15-20 infrastructure skills (multiple platforms)
- ~12-15 auth/security skills (multiple providers)
- ~8-10 decision matrix skills (selection guidance)
- ~15-20 meta-capability skills (quality enforcement)
- ~5-10 integration skills (technology combinations)
- **Total: 120-150 skills minimum for comprehensive coverage**

**Why**: Each major technology choice (Fastify vs Express vs Hono, Drizzle vs Prisma, Clerk vs Auth.js) requires separate skills. Underestimating leads to generic, framework-agnostic skills that violate the architecture separation rules.

**Solution**: Calculate skills systematically: (number of frameworks) × (capabilities per framework) + decision matrices + meta-capabilities + integrations.

---

**❌ MISTAKE 5: Ignoring Skill Dependencies and Ordering**

**WRONG:**
- Batch 1: Random mix of frontend, backend, deployment skills
- Batch 2: Animation skills before basic React skills exist
- Batch 3: Integration skills before component skills exist

**CORRECT:**
- Batch 1: Core backend frameworks (foundation)
- Batch 2: Database & ORM (data layer depends on backend)
- Batch 3: Auth & Security (depends on backend + database)
- Batch 4: Frontend core (UI layer)
- Batch 5: API protocols & Integration (connects frontend + backend)
- Batch 6+: Deployment, monitoring, testing, animations

**Why**: Skills have logical dependencies. Integration skills require both technologies to exist first. Frontend data fetching skills need backend API skills to reference.

**Solution**: Create a dependency-aware batch order that builds from foundation (runtime, frameworks) to integration (combining technologies).

---

**❌ MISTAKE 6: Insufficient Skill Template Definition**

**WRONG:**
- "Each skill should have instructions and examples"
- No standardized structure
- Missing required sections
- Inconsistent quality across skills

**CORRECT:**
Define a complete template with all required sections:
```yaml
---
name: skill-name
description: [specific format requirements]
license: Apache-2.0
compatibility: [environment requirements]
metadata:
  author: [value]
  version: [value]
  framework: [value]
  category: [value]
  runtime: [value]
  platform: [value]
allowed-tools: [tool list]
---

# [Required sections:]
- When to use this skill
- Prerequisites
- Instructions (step-by-step)
- Examples (minimum 2)
- Edge Cases
- Troubleshooting
- Best Practices
- Success Criteria
- References
```

**Why**: Without a standardized template, skills will have inconsistent structure, missing sections, and variable quality. The template ensures every skill meets production standards.

**Solution**: Define the complete template BEFORE generation begins, with specific requirements for each section.

---

**❌ MISTAKE 7: No Quality Validation Criteria**

**WRONG:**
- Generate skills and assume they're correct
- No checklist for completeness
- No content quality standards
- No verification process

**CORRECT:**
Define validation criteria upfront:

**Structural Validation:**
- ✅ Valid YAML frontmatter with all required fields
- ✅ Directory name matches skill name exactly
- ✅ Name follows conventions (lowercase, hyphens, max 64 chars)
- ✅ Description 100-1024 characters with keywords

**Content Quality:**
- ✅ No placeholder text ("TODO", "[Add content]")
- ✅ At least 2 concrete code examples
- ✅ Edge cases documented (minimum 2)
- ✅ Troubleshooting section populated
- ✅ Best practices listed (minimum 3)
- ✅ Success criteria checklist (minimum 4 items)
- ✅ References to official documentation

**Production Readiness:**
- ✅ Security considerations included
- ✅ Performance considerations included
- ✅ Error handling patterns documented
- ✅ Scalability considerations noted

**Why**: Without validation criteria, generated skills may be incomplete, have placeholders, or lack production-grade quality.

**Solution**: Create a quality checklist and validate each batch against it before proceeding.

---

**❌ MISTAKE 8: Unclear Review Process**

**WRONG:**
- Generate all 120 skills, then ask for review
- No intermediate checkpoints
- No sample skill inspection
- Binary accept/reject of entire batch

**CORRECT:**
- Generate batch of 10-15 skills
- Present batch summary (skill names, categories)
- Show 2-3 representative skills for spot-check
- Get approval before next batch
- Allow for iterative refinement

**Why**: Reviewing 120 skills at once is overwhelming and errors compound. Batch reviews with samples allow course correction early.

**Solution**: Define review cadence upfront (after each batch, with sample inspection).

---

##### REQUIRED PLANNING ELEMENTS

Before generating any skills, the implementation plan MUST include:

1. **Directory Structure Confirmation**
   - Explicitly show flat structure (not nested)
   - Confirm all skills are siblings
   - Show example paths: `.agent/skills/skill-name/SKILL.md`

2. **Naming Convention Matrix**
   - Define prefixes for each technology category
   - Show examples of correct vs incorrect names
   - Document naming pattern for each framework/platform

3. **Complete Skill Inventory**
   - List all planned skills by name
   - Organize by technology/domain for clarity
   - Estimate total count accurately
   - Include decision matrix and meta-capability skills

4. **Dependency-Ordered Batches**
   - Group related skills together
   - Order batches by dependencies
   - 10-15 skills per batch
   - Include time estimates per batch

5. **Standardized Template**
   - Complete YAML frontmatter specification
   - All required Markdown sections defined
   - Content requirements for each section
   - Quality standards specified

6. **Validation Criteria**
   - Structural validation checklist
   - Content quality checklist
   - Production readiness checklist
   - Review process defined

7. **Realistic Timeline**
   - Time estimate per skill (10-15 minutes)
   - Time estimate per batch (2-3 hours for 10-15 skills)
   - Total time estimate for full project
   - Checkpoint/review time included

8. **User Decision Points**
   - Scope confirmation (all skills or subset?)
   - Batch size preference
   - Review cadence preference
   - Reference file depth (self-contained vs separate files)
   - Script generation approach
   - Starting priority

---

##### IMPLEMENTATION PLAN TEMPLATE

```markdown
# Agent Skills System - Implementation Plan

## Critical Corrections to Avoid Common Mistakes

### ✅ Directory Structure (FLAT, NOT NESTED)
[Show correct flat structure]

### ✅ Naming Conventions
[Define technology prefixes and patterns]

### ✅ Complete Skill Inventory
[List all ~120-150 skills organized by category]

### ✅ Dependency-Ordered Batches
[Group 10-15 skills per batch, ordered by dependencies]

### ✅ Standardized Template
[Complete YAML + Markdown template]

### ✅ Validation Criteria
[Structural + Content + Production checklists]

### ✅ Realistic Timeline
[Per-skill, per-batch, total estimates]

### ✅ User Decision Points
[Questions requiring user input before proceeding]

## Batch Execution Plan

### Batch 1: [Domain] (10-15 skills)
[List skills, time estimate, dependencies]

### Batch 2: [Domain] (10-15 skills)
[Continue for all batches...]

## Quality Assurance

[Validation checklist and review process]

## Questions for User Confirmation

[Scope, batch size, review cadence, etc.]
```

---

##### VERIFICATION BEFORE SKILL GENERATION

Before generating the first skill, verify the plan includes:

- [ ] Flat directory structure (not nested)
- [ ] Consistent naming prefixes defined
- [ ] Complete skill inventory (~120-150 skills)
- [ ] Batches of 10-15 skills (not 3-5)
- [ ] Dependency-aware batch ordering
- [ ] Complete skill template with all sections
- [ ] Validation criteria checklist
- [ ] Realistic time estimates
- [ ] User decision points documented
- [ ] Review process defined

**If any checkbox is unchecked, the plan is incomplete and must be revised before proceeding.**

---

#### CODE REFACTOR GUIDELINES

When performing code refactoring, follow these best practices and leverage the appropriate skills from `.agent/skills/`.

##### Refactoring Best Practices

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

##### Skills for Code Refactoring

**Architecture & Modularity:**
- `modularity-enforcement` - Module boundary validation, circular dependency detection
- `design-consistency-check` - Design pattern validation
- `completeness-check` - Implementation completeness verification
- `best-practice-alignment` - Pattern validation, code quality standards

**Code Quality & Patterns:**
- `deprecated-pattern-detection` - Legacy code identification, migration recommendations
- `react-composition-patterns` - Component composition, compound components, render props
- `react-rendering-perf` - Preventing unnecessary re-renders, memo, useMemo, useCallback
- `react-context-patterns` - When to use Context vs Composition
- `react-custom-hooks` - Logic extraction and standardization
- `react-19-compiler` - Optimizing for the new React compiler

**TypeScript & Type Safety:**
- `typescript-advanced-patterns` - Generics, conditional types, mapped types
- `typescript-strict-types` - Avoiding any, branded types, discriminated unions
- `zod-schema-validation` - Runtime type validation

**Performance Optimization:**
- `frontend-performance-optimization` - Code splitting, lazy loading, memoization
- `core-web-vitals-optimization` - LCP, FID, CLS improvements
- `nodejs-performance-tuning` - Event loop, memory, clustering optimization
- `postgres-query-optimization` - Query analysis, index optimization

**Testing & Quality Assurance:**
- `vitest-unit-testing` - Unit test patterns
- `vitest-integration-testing` - Integration test patterns
- `testing-library-patterns` - User-centric component testing
- `test-coverage-strategies` - Coverage metrics and improvement

**Review & Audit:**
- `pr-reviewer-checklist` - Standardized code review checklists
- `api-surface-audit` - API consistency and design standards
- `security-boundary-validation` - Security architecture review
- `observability-coverage-audit` - Metrics, logging, tracing completeness

**Documentation:**
- `jsdoc-standard-docs` - Inline documentation standards
- `git-conventional-commits` - Standardized commit messages

##### Refactoring Checklist

```markdown
## Pre-Refactor
- [ ] Tests exist and pass for current implementation
- [ ] Profiling data collected (if performance-related)
- [ ] Scope clearly defined

## During Refactor
- [ ] Changes are incremental and focused
- [ ] Type safety maintained or improved
- [ ] No functionality changes
- [ ] JSDoc comments added/updated

## Post-Refactor
- [ ] All existing tests pass
- [ ] New tests added for new code paths
- [ ] No circular dependencies introduced
- [ ] Code review completed
- [ ] Documentation updated
```

---

#### VALIDATION

Use the skills-ref reference library to validate skills:

```bash
# Validate single skill
skills-ref validate ./my-skill

# Validate all skills in directory
skills-ref validate ./.agent/skills
```

Validation checks:
- YAML frontmatter is valid
- All required fields present
- Field constraints met (character limits, naming conventions)
- Directory name matches skill name
- File references are valid

---

#### OUTPUT REQUIREMENTS

**Produce ONLY:**

1. Complete skill directory structure
2. All SKILL.md files with proper YAML frontmatter and Markdown body
3. Supporting files in scripts/, references/, assets/ as needed
4. No explanations, preambles, or commentary
5. Skills must be production-grade, complete, and immediately usable

**Output Format:**
```
.agent/skills/
├── [skill-name-1]/
│   ├── SKILL.md
│   ├── scripts/
│   ├── references/
│   └── assets/
├── [skill-name-2]/
│   └── SKILL.md
...
```

---

**BEGIN SKILL GENERATION FOLLOWING THE AGENT SKILLS OPEN STANDARD**

Reference: https://agentskills.io/specification
GitHub: https://github.com/agentskills/agentskills
Validation: https://github.com/agentskills/agentskills/tree/main/skills-ref