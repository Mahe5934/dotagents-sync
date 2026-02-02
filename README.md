# Agent Skills Library

A comprehensive collection of **185+ AI agent skills** for building production-grade web applications with TypeScript, React, Next.js, Node.js, and modern infrastructure tools.

## What Are Skills?

Skills are structured knowledge modules that extend AI agent capabilities for specialized tasks. Each skill contains:

- **SKILL.md** - Main instruction file with YAML frontmatter and detailed markdown instructions
- **scripts/** - Helper scripts and utilities (optional)
- **examples/** - Reference implementations (optional)
- **resources/** - Templates and assets (optional)

## Skill Categories

### Frontend

| Category | Skills |
|----------|--------|
| React 19 | `react-19-server-components`, `react-19-hooks-patterns`, `react-19-compiler`, `react-19-concurrent-features` |
| Next.js 15 | `nextjs-15-app-router`, `nextjs-15-data-fetching`, `nextjs-15-server-actions`, `nextjs-15-image-optimization`, `nextjs-15-metadata-seo` |
| State Management | `zustand-global-state`, `jotai-atomic-state`, `tanstack-query-server-state`, `react-context-patterns` |
| Styling | `tailwind-css-patterns`, `tailwind-design-tokens`, `css-view-transitions` |
| Animation | `framer-motion-animations`, `framer-motion-layout-animations`, `gsap-timeline-animations`, `react-spring-physics-animations`, `lottie-web-animations`, `threejs-react-integration` |

### Backend

| Category | Skills |
|----------|--------|
| Express | `express-api-design`, `express-error-handling`, `express-middleware-patterns`, `express-drizzle-integration` |
| Fastify | `fastify-api-design`, `fastify-plugins-lifecycle`, `fastify-error-handling`, `fastify-schema-validation`, `fastify-prisma-integration` |
| Hono | `hono-edge-apis`, `hono-middleware-patterns`, `hono-multi-runtime`, `hono-drizzle-edge-integration` |
| Node.js | `nodejs-event-loop`, `nodejs-performance-tuning`, `bun-optimization` |

### Database

| Category | Skills |
|----------|--------|
| PostgreSQL | `postgres-schema-design`, `postgres-query-optimization`, `postgres-indexing-strategies`, `neon-serverless-postgres` |
| SQLite | `sqlite-patterns`, `turso-edge-replication` |
| Redis | `redis-caching-patterns`, `upstash-serverless-redis` |
| Drizzle ORM | `drizzle-orm-patterns`, `drizzle-query-building` |
| Prisma ORM | `prisma-patterns`, `prisma-migrations`, `prisma-client-patterns` |

### Authentication & Security

| Category | Skills |
|----------|--------|
| Auth Providers | `clerk-integration`, `clerk-webhooks`, `authjs-providers-setup`, `authjs-session-strategies`, `supabase-auth-row-level-security`, `firebase-auth-integration`, `better-auth-custom-flows` |
| Security | `jwt-implementation`, `oauth-pkce-flow`, `mfa-implementation`, `cors-configuration`, `csrf-protection`, `xss-protection`, `sql-injection-prevention`, `rate-limiting-strategies`, `content-security-policy` |

### API Design

| Category | Skills |
|----------|--------|
| Protocols | `rest-api-design`, `rest-api-versioning`, `graphql-schema-design`, `trpc-end-to-end-types`, `trpc-monorepo-setup`, `grpc-microservices-rpc`, `websocket-production-patterns` |
| Integration | `nextjs-trpc-integration`, `nextjs-prisma-integration`, `react-tanstack-query-integration` |

### DevOps & Deployment

| Category | Skills |
|----------|--------|
| Platforms | `vercel-nextjs-deployment`, `vercel-edge-functions`, `cloudflare-workers-deployment`, `cloudflare-pages-deployment`, `fly-global-deployment`, `railway-deployment`, `aws-lambda-deployment`, `aws-ecs-deployment` |
| Containers | `docker-multi-stage-builds`, `k8s-deployment-manifests`, `k8s-scaling-strategies` |
| CI/CD | `github-actions-workflows`, `github-actions-caching`, `gitlab-ci-pipelines`, `git-conventional-commits` |

### Observability

| Category | Skills |
|----------|--------|
| Monitoring | `prometheus-metrics-collection`, `grafana-dashboards`, `datadog-full-stack-observability` |
| Logging | `pino-structured-logging`, `winston-logging-patterns`, `axiom-serverless-logging` |
| Tracing | `distributed-tracing`, `sentry-error-tracking`, `sentry-performance-monitoring` |

### Testing

| Category | Skills |
|----------|--------|
| Unit/Integration | `vitest-unit-testing`, `vitest-integration-testing`, `testing-library-patterns`, `msw-api-mocking` |
| E2E | `playwright-e2e-testing`, `playwright-component-testing`, `e2e-ci-integration` |
| Coverage | `test-coverage-strategies` |

### AI Agent Development

| Category | Skills |
|----------|--------|
| MCP | `mcp-server-setup-typescript`, `mcp-client-integration`, `mcp-tool-definition-schema`, `mcp-resource-templating` |
| LLM | `llm-system-prompt-design`, `llm-context-window-management` |
| Agent Architecture | `agent-single-vs-multi-patterns`, `agent-orchestration-strategies`, `agent-to-agent-negotiation`, `agent-memory-vector-stores`, `agent-tool-error-handling`, `agent-protocol-selection` |

### Meta Skills

Quality and validation skills that operate on generated code:

- `completeness-check` - Verify implementation completeness
- `security-boundary-validation` - Audit security boundaries
- `api-surface-audit` - Validate API consistency
- `production-readiness-gate` - Pre-deployment validation
- `self-review-loop` - Self-review generated code
- `deprecated-pattern-detection` - Identify legacy patterns

## Skill Format

Each skill follows this structure:

```yaml
---
name: skill-name
description: Short description. Use when [trigger condition].
license: Apache-2.0
compatibility: Technology versions
metadata:
  author: author-name
  version: "1.0.0"
  category: category-name
  tags: [tag1, tag2]
allowed-tools: Bash(npm:*) Read Write
---

# Skill Title

## When to use this skill

Primary use cases and trigger keywords.

## Prerequisites

Required dependencies and setup.

## Instructions

Step-by-step implementation guide with code examples.

## Best Practices

Recommendations and patterns.

## Success Criteria

Checklist for validation.

## References

Official documentation links.
```

## Usage

When a skill is relevant to your task, read the `SKILL.md` file:

```bash
# Example: Read the Drizzle ORM skill
cat skills/drizzle-orm-patterns/SKILL.md
```

AI agents automatically detect relevant skills based on context and task requirements.

## Decision Matrix Skills

Selection guides for choosing technologies:

| Skill | Helps Choose |
|-------|--------------|
| `auth-provider-selection` | Authentication solution |
| `backend-framework-selection` | Express vs Fastify vs Hono |
| `database-selection` | PostgreSQL vs SQLite vs Redis |
| `orm-selection-strategy` | Drizzle vs Prisma vs Kysely |
| `deployment-platform-selection` | Vercel vs Cloudflare vs AWS |
| `state-management-selection` | Zustand vs Jotai vs TanStack Query |
| `api-protocol-selection` | REST vs tRPC vs GraphQL |
| `runtime-selection` | Node.js vs Bun vs Deno |

## License

Apache-2.0
