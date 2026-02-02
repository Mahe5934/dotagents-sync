---
name: railway-deployment
description: Deploy applications to Railway with zero-config deployments, managed databases, and automatic CI/CD. Covers Railway CLI, services, variables, and deployment patterns. Use when deploying full-stack apps with integrated databases.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js, Railway CLI, and Railway account.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: infrastructure
  runtime: nodejs
  platform: railway
  tags: [railway, deployment, hosting, postgres, ci-cd, managed]
allowed-tools: Bash(railway:*) Bash(npm:*) Bash(git:*) Read Write
---

# Railway Deployment

## When to use this skill

Use when deploying applications to Railway for simple, managed deployments.

**Primary Use Cases:**
- Deploying full-stack applications with databases
- Setting up managed PostgreSQL/Redis/MySQL
- Zero-config deployments from Git
- Deploying Docker containers
- Preview environments for branches

**Trigger Keywords:**
Railway, railway deploy, Railway CLI, managed hosting, Railway Postgres

**Related Skills:**
- `postgres-schema-design` - Database design
- `docker-multi-stage-builds` - Container optimization

**When NOT to use:**
- For edge deployments (use `cloudflare-workers-deployment`)
- For Next.js with edge (use `vercel-nextjs-deployment`)

## Prerequisites

### Required Tools
- **Node.js** (18.0.0+)
- **Railway CLI** (latest)
- **Git** (2.30.0+)

```bash
npm install -g @railway/cli
railway login
```

## Instructions

### Step 1: Initialize Railway Project

```bash
railway init
# ? Select a project: Create new project
# ? Enter project name: my-app
```

### Step 2: Link to Repository

```bash
railway link
# Select your project from the list
```

### Step 3: Add Services

```bash
# Add PostgreSQL
railway add --plugin postgresql

# Add Redis
railway add --plugin redis
```

### Step 4: Configure Variables

```bash
railway variables set NODE_ENV=production
railway variables set API_KEY=secret

# View variables
railway variables
```

### Step 5: Deploy

```bash
# Deploy from local
railway up

# Or connect Git for auto-deploy
railway link
git push origin main
```

**Expected Output:**
```
Deploying my-app...
Build: succeeded
Deploy: succeeded
https://my-app.up.railway.app
```

## Examples

### Example 1: Full-Stack App

```bash
# Initialize project
railway init

# Add Postgres
railway add --plugin postgresql

# Get connection string
railway variables

# Deploy
railway up
```

**railway.json:**
```json
{
  "build": {
    "builder": "nixpacks"
  },
  "deploy": {
    "startCommand": "npm start",
    "healthcheckPath": "/health"
  }
}
```

### Example 2: Monorepo Deployment

```bash
# Deploy specific directory
railway up --detach --directory ./apps/api
```

## Edge Cases

### Case 1: Build Timeout
**Handling**: Optimize build, increase timeout in settings.

### Case 2: Database Connection Limit
**Handling**: Use connection pooling (PgBouncer included).

## Troubleshooting

### Issue: Deploy fails
**Solution**: Check `railway logs` for build errors.

### Issue: Variables not available
**Cause**: Missing service link. Use `railway link`.

## Best Practices

1. **Use Nixpacks** - Auto-detects build configuration
2. **Set healthchecks** - Enables zero-downtime deploys
3. **Use private networking** - Secure service-to-service

## Success Criteria

- [ ] App deploys successfully
- [ ] Database connections work
- [ ] Environment variables accessible
- [ ] Auto-deploy on push works

## References

- [Railway Documentation](https://docs.railway.app/)
- [Railway CLI](https://docs.railway.app/develop/cli)
- [Railway Plugins](https://docs.railway.app/reference/plugins)
