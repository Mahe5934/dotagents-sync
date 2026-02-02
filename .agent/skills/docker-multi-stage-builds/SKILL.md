---
name: docker-multi-stage-builds
description: Optimize Docker images with multi-stage builds for smaller, secure production containers. Covers build optimization, layer caching, and security hardening. Use when containerizing Node.js applications for production deployment.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Docker 20+, Node.js applications.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: docker
  category: infrastructure
  runtime: multi
  platform: multi
  tags: [docker, containers, multi-stage, optimization, security]
allowed-tools: Bash(docker:*) Bash(npm:*) Read Write
---

# Docker Multi-Stage Builds

## When to use this skill

Use when containerizing applications with optimized, production-ready Docker images.

**Primary Use Cases:**
- Building minimal production containers
- Separating build and runtime dependencies
- Optimizing image size and layer caching
- Hardening container security
- Preparing for Kubernetes deployment

**Trigger Keywords:**
Docker, multi-stage build, Dockerfile, container optimization, Docker security, production container

**Related Skills:**
- `k8s-deployment-manifests` - Deploy containers to Kubernetes
- `fly-global-deployment` - Deploy to Fly.io

## Prerequisites

### Required Tools
- **Docker** (20.10.0+)
- **Docker Buildx** (for multi-platform builds)

```bash
docker --version
docker buildx version
```

## Instructions

### Step 1: Create Multi-Stage Dockerfile

```dockerfile
# Dockerfile
# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 3: Runner (Production)
FROM node:20-alpine AS runner
WORKDIR /app

# Security: Run as non-root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodejs

COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/package.json ./

USER nodejs
EXPOSE 3000
ENV NODE_ENV=production

CMD ["node", "dist/index.js"]
```

### Step 2: Create .dockerignore

```
# .dockerignore
node_modules
npm-debug.log
Dockerfile*
docker-compose*
.git
.gitignore
README.md
.env*
coverage
.nyc_output
```

### Step 3: Build Image

```bash
# Build with cache
docker build -t my-app:latest .

# Build for specific platform
docker buildx build --platform linux/amd64 -t my-app:latest .

# Build with build args
docker build --build-arg NODE_ENV=production -t my-app:latest .
```

### Step 4: Optimize Caching

```dockerfile
# Optimize layer caching
FROM node:20-alpine AS deps
WORKDIR /app

# Copy only package files first (cached layer)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source after dependencies (changes more often)
COPY . .
```

## Examples

### Example 1: Next.js Dockerfile

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
```

### Example 2: Distroless Image

```dockerfile
FROM node:20 AS builder
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
CMD ["dist/index.js"]
```

## Edge Cases

### Case 1: Native Dependencies
**Handling**: Build on same platform as production:
```bash
docker buildx build --platform linux/amd64 .
```

### Case 2: Large node_modules
**Handling**: Use `npm ci --only=production` in final stage.

## Troubleshooting

### Issue: Build fails on COPY
**Cause**: File doesn't exist or is in .dockerignore.
**Solution**: Check paths and .dockerignore.

### Issue: Permission denied at runtime
**Solution**: Add `--chown` to COPY commands.

## Best Practices

1. **Use specific tags** - `node:20-alpine` not `node:latest`
2. **Run as non-root** - Security hardening
3. **Minimize layers** - Combine RUN commands
4. **Use .dockerignore** - Reduce build context

## Success Criteria

- [ ] Image builds successfully
- [ ] Final image under 200MB
- [ ] Runs as non-root user
- [ ] No dev dependencies in production

## References

- [Docker Multi-Stage Builds](https://docs.docker.com/build/building/multi-stage/)
- [Dockerfile Best Practices](https://docs.docker.com/develop/develop-images/guidelines/)
