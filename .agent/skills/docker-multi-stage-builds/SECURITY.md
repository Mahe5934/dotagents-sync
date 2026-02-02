---
name: docker-multi-stage-builds
description: Optimize Docker images with multi-stage builds for smaller, secure production containers. Covers build optimization, layer caching, and security hardening. Use when containerizing Node.js applications for production deployment.
---

# Extended: Container Security Patterns

This skill extends [docker-multi-stage-builds](../docker-multi-stage-builds/SKILL.md) with additional security hardening.

## Security Hardening Patterns

### Non-Root User Execution

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS production
# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 -G nodejs

WORKDIR /app
COPY --from=build --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --chown=nextjs:nodejs . .

# Switch to non-root user
USER nextjs

EXPOSE 3000
CMD ["node", "server.js"]
```

### Minimal Base Images

```dockerfile
# Prefer distroless for smallest attack surface
FROM gcr.io/distroless/nodejs20-debian12

# Or use alpine with security updates
FROM node:20-alpine
RUN apk update && apk upgrade --no-cache

# Or slim variants
FROM node:20-slim
```

### Secret Handling

```dockerfile
# NEVER do this
ENV DATABASE_URL=postgres://user:password@host/db

# DO: Use build secrets (Docker BuildKit)
# syntax=docker/dockerfile:1
FROM node:20-alpine
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci

# Build with:
# docker build --secret id=npmrc,src=.npmrc .
```

### Security Scanning

```bash
# Scan with Trivy
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image myapp:latest

# Scan with Snyk
snyk container test myapp:latest

# Add to CI
- name: Scan Docker image
  uses: aquasecurity/trivy-action@master
  with:
    image-ref: 'myapp:${{ github.sha }}'
    format: 'table'
    exit-code: '1'
    severity: 'CRITICAL,HIGH'
```

### Read-Only Root Filesystem

```yaml
# docker-compose.yml
services:
  app:
    image: myapp:latest
    read_only: true
    tmpfs:
      - /tmp
      - /app/.next/cache
    security_opt:
      - no-new-privileges:true
```

### Health Checks

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js || exit 1
```

## Best Practices Checklist

- [ ] Use multi-stage builds
- [ ] Run as non-root user
- [ ] Use minimal base image
- [ ] No secrets in image
- [ ] Scan for vulnerabilities
- [ ] Set read-only filesystem where possible
- [ ] Include health checks
- [ ] Pin base image versions
