---
name: fly-global-deployment
description: Deploy applications globally on Fly.io with automatic scaling and multi-region deployment. Covers flyctl CLI, Fly Machines, persistent volumes, and deployment strategies. Use when deploying containerized apps requiring global distribution.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Docker, flyctl CLI, and Fly.io account.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: docker
  category: infrastructure
  runtime: multi
  platform: fly
  tags: [fly, deployment, global, docker, containers, scaling]
allowed-tools: Bash(fly:*) Bash(docker:*) Bash(npm:*) Read Write
---

# Fly.io Global Deployment

## When to use this skill

Use when deploying containerized applications globally on Fly.io.

**Primary Use Cases:**
- Deploying Docker containers globally
- Near-user deployment for low latency
- Running databases with persistent volumes
- Deploying full-stack applications
- Multi-region deployments with automatic failover

**Trigger Keywords:**
Fly.io, flyctl, global deployment, multi-region, Fly Machines, fly deploy

**Related Skills:**
- `docker-multi-stage-builds` - Container optimization
- `postgres-schema-design` - Fly Postgres databases

**When NOT to use:**
- For serverless edge functions (use `cloudflare-workers-deployment`)
- For Next.js static sites (use `vercel-nextjs-deployment`)

## Prerequisites

### Required Tools
- **Docker** (24.0.0+)
- **flyctl CLI** (latest)
- **Fly.io account** (free tier available)

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh
fly auth login
```

## Instructions

### Step 1: Initialize Fly App

```bash
fly launch
# ? Choose an app name: my-app
# ? Select region: iad (Ashburn, Virginia)
# ? Create .dockerignore from .gitignore? Yes
```

**Generated fly.toml:**
```toml
app = "my-app"
primary_region = "iad"

[build]

[http_service]
  internal_port = 3000
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true
  min_machines_running = 1

[[vm]]
  cpu_kind = "shared"
  cpus = 1
  memory_mb = 256
```

### Step 2: Configure Dockerfile

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### Step 3: Set Secrets

```bash
fly secrets set DATABASE_URL="postgres://..." API_KEY="secret"
fly secrets list
```

### Step 4: Deploy

```bash
fly deploy

# Deploy to multiple regions
fly scale count 2 --region iad,fra
```

**Expected Output:**
```
==> Verifying app config
==> Building image
==> Pushing image
==> Creating release
==> Release v1 created
==> https://my-app.fly.dev
```

### Step 5: Add Persistent Storage

```bash
fly volumes create data --size 1 --region iad
```

```toml
# fly.toml
[mounts]
  source = "data"
  destination = "/data"
```

## Examples

### Example 1: Multi-Region Deployment

```bash
# Scale to 3 regions
fly scale count 3 --region iad,lhr,nrt

# Check status
fly status
```

### Example 2: Fly Postgres

```bash
fly postgres create --name my-app-db
fly postgres attach my-app-db
```

## Edge Cases

### Case 1: Cold Start Latency
**Handling**: Set `min_machines_running = 1` to keep instances warm.

### Case 2: Volume Region Lock
**Handling**: Volumes are region-specific. Use replicated databases.

## Troubleshooting

### Issue: Deploy fails
**Solution**: Check `fly logs` for container errors.

### Issue: Machine not starting
**Solution**: Verify Dockerfile healthcheck and exposed ports.

## Best Practices

1. **Use multi-stage builds** - Reduce image size
2. **Set resource limits** - Prevent cost overruns
3. **Enable auto-scaling** - Handle traffic spikes

## Success Criteria

- [ ] App deploys to primary region
- [ ] Health checks pass
- [ ] Multi-region scaling works
- [ ] Secrets are accessible

## References

- [Fly.io Documentation](https://fly.io/docs/)
- [flyctl Reference](https://fly.io/docs/flyctl/)
- [Fly Machines](https://fly.io/docs/machines/)
