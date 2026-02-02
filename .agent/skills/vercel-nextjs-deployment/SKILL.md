---
name: vercel-nextjs-deployment
description: Deploy Next.js applications to Vercel with zero-config deployment, environment variables, preview deployments, and production optimization. Use when deploying Next.js apps to Vercel, setting up CI/CD for Next.js, or configuring preview environments for pull requests.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Next.js 14+, Vercel CLI, and Git integration.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: infrastructure
  runtime: nodejs
  platform: vercel
  tags: [vercel, nextjs, deployment, hosting, ci-cd, preview, production]
allowed-tools: Bash(npm:*) Bash(npx:*) Bash(vercel:*) Bash(git:*) Read Write
---

# Vercel Next.js Deployment

## When to use this skill

Use this skill when deploying Next.js applications to Vercel's hosting platform for production-ready deployments with automatic CI/CD integration.

**Primary Use Cases:**
- Deploying Next.js applications to Vercel hosting
- Setting up automatic preview deployments for pull requests
- Configuring environment variables for different environments
- Optimizing Next.js builds for Vercel's infrastructure
- Setting up custom domains and SSL certificates

**Trigger Keywords:**
Vercel deployment, deploy Next.js, Vercel hosting, preview deployments, Vercel CLI, Vercel configuration, production deployment, Vercel environment variables, Next.js hosting

**Applicable Situations:**
- **Initial Deployment**: Setting up first deployment of a Next.js project
- **CI/CD Integration**: Connecting GitHub/GitLab for automatic deployments
- **Environment Configuration**: Managing secrets and environment variables
- **Domain Setup**: Configuring custom domains with SSL
- **Performance Optimization**: Leveraging Vercel's edge network and caching
- **Team Collaboration**: Setting up preview URLs for code review

**Related Skills:**
- `vercel-edge-functions` - Deploy edge functions alongside your Next.js app
- `nextjs-15-app-router` - Build the Next.js application to deploy
- `github-actions-workflows` - Custom CI/CD before Vercel deployment

**When NOT to use:**
- For non-Next.js static sites (use `cloudflare-pages-deployment`)
- When self-hosting is required (use `docker-multi-stage-builds`)
- For backend-only APIs (consider `vercel-edge-functions` or `hono-edge-apis`)
- When cost constraints prohibit managed hosting

## Prerequisites

### Required Tools
- **Node.js** (version 18.0.0 or higher)
- **npm** (version 9.0.0 or higher) or **pnpm** (version 8.0.0+)
- **Vercel CLI** (version 33.0.0 or higher)
- **Git** (version 2.30.0 or higher)

### Required Packages

```bash
# Install Vercel CLI globally
npm install -g vercel@latest

# Verify installation
vercel --version
# Expected: vercel 33.x.x
```

### Environment Requirements
- **Operating System**: Linux, macOS, or Windows
- **Runtime**: Node.js 18+ (LTS recommended)
- **Network**: Internet access for deployment
- **Accounts**: Vercel account (free tier available)
- **Repository**: Git repository (GitHub, GitLab, or Bitbucket)

### Prior Knowledge
- Understanding of Next.js application structure
- Familiarity with environment variables and secrets
- Basic knowledge of DNS and domain configuration
- Understanding of CI/CD concepts

### Setup Steps

1. **Create Vercel account**:
   ```bash
   # Visit https://vercel.com/signup
   # Connect with GitHub, GitLab, or email
   ```

2. **Install and authenticate Vercel CLI**:
   ```bash
   npm install -g vercel
   vercel login
   # Follow browser authentication flow
   ```

3. **Verify authentication**:
   ```bash
   vercel whoami
   # Output: your-username
   ```

## Instructions

### Step 1: Initialize Vercel Project

Link your Next.js project to Vercel for deployment.

```bash
# Navigate to project directory
cd your-nextjs-app

# Initialize Vercel project
vercel link

# Follow prompts:
# ? Set up "~/your-nextjs-app"? [Y/n] Y
# ? Which scope should contain your project? your-team
# ? Link to existing project? [y/N] N
# ? What's your project's name? your-nextjs-app
# ? In which directory is your code located? ./
```

**Expected Output:**
```
Linked to your-team/your-nextjs-app (created .vercel)
```

**Why this step**:
- Creates `.vercel` directory with project configuration
- Links local project to Vercel dashboard
- Enables CLI commands for this project
- Sets up project scope and team access

### Step 2: Configure vercel.json

Create project configuration for build settings and routing.

```json
// vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "installCommand": "npm ci",
  "regions": ["iad1"],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    },
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "no-store, max-age=0"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/health",
      "destination": "/api/health"
    }
  ],
  "redirects": [
    {
      "source": "/old-page",
      "destination": "/new-page",
      "permanent": true
    }
  ]
}
```

**Expected Output:**
Configuration file created that Vercel reads during build.

**Why this step**:
- Overrides default build behavior when needed
- Sets security headers for all responses
- Configures URL rewrites and redirects
- Specifies deployment regions for latency optimization

### Step 3: Configure Environment Variables

Set up environment variables for different deployment environments.

```bash
# Add environment variable for all environments
vercel env add NEXT_PUBLIC_API_URL

# Follow prompts:
# ? What's the value of NEXT_PUBLIC_API_URL? https://api.example.com
# ? Add NEXT_PUBLIC_API_URL to which Environments? Production, Preview, Development

# Add secret (not visible after creation)
vercel env add DATABASE_URL

# ? What's the value of DATABASE_URL? postgresql://user:pass@host/db
# ? Add DATABASE_URL to which Environments? Production
```

**Alternative: Use .env files locally**:
```bash
# .env.local (local development)
NEXT_PUBLIC_API_URL=http://localhost:3001
DATABASE_URL=postgresql://localhost:5432/dev

# .env.production (production values go to Vercel dashboard)
```

```bash
# Pull environment variables from Vercel to local
vercel env pull .env.local
```

**Expected Output:**
```
Downloading Development Environment Variables for your-nextjs-app
Created .env.local file
```

**Why this step**:
- Separates configuration from code
- Enables different values per environment
- Keeps secrets out of version control
- Allows preview deployments with staging configs

### Step 4: Deploy to Production

Deploy your application to Vercel production environment.

```bash
# Deploy to production
vercel --prod

# Or deploy preview first, then promote
vercel
# Returns: https://your-app-abc123.vercel.app

# Promote preview to production
vercel promote https://your-app-abc123.vercel.app
```

**Expected Output:**
```
Vercel CLI 33.x.x
🔍  Inspect: https://vercel.com/your-team/your-app/abc123
✅  Production: https://your-app.vercel.app [5s]
```

**Why this step**:
- Builds and deploys application to Vercel's edge network
- Generates unique deployment URL
- Enables rollback to previous deployments
- Triggers any configured webhooks

### Step 5: Connect Git Repository for Automatic Deployments

Set up automatic deployments on git push.

```bash
# Connect to GitHub repository
vercel git connect

# Or configure via Vercel Dashboard:
# 1. Go to https://vercel.com/dashboard
# 2. Select your project
# 3. Settings > Git > Connected Git Repository
# 4. Connect GitHub/GitLab/Bitbucket
```

**Configure deployment settings in dashboard**:
- **Production Branch**: `main` or `master`
- **Preview Branches**: All other branches
- **Ignored Build Step**: Skip builds for documentation-only changes

```bash
# Create vercel.json ignore configuration
{
  "git": {
    "deploymentEnabled": {
      "main": true,
      "staging/*": true,
      "feature/*": true
    }
  },
  "ignoreCommand": "git diff --quiet HEAD^ HEAD -- src/ package.json"
}
```

**Expected Output:**
Every push to connected repository triggers automatic deployment.

**Why this step**:
- Enables continuous deployment
- Creates preview URLs for pull requests
- Integrates with GitHub checks and comments
- Allows branch-based deployment strategies

### Step 6: Configure Custom Domain

Set up a custom domain with automatic SSL.

```bash
# Add custom domain
vercel domains add example.com

# Add www subdomain
vercel domains add www.example.com

# List domains
vercel domains ls
```

**DNS Configuration**:
```
# For apex domain (example.com)
Type: A
Name: @
Value: 76.76.21.21

# For subdomain (www.example.com)
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

**Expected Output:**
```
Success! Domain example.com added to your-nextjs-app
  Configured with project your-nextjs-app
  SSL Certificate: Issued
```

**Why this step**:
- Enables branded URLs for production
- Automatic SSL certificate provisioning
- Global edge caching for your domain
- Supports multiple domains per project

## Examples

### Example 1: Basic Next.js Deployment

**Scenario**: Deploy a basic Next.js 14 application to Vercel.

**Project Structure:**
```
my-nextjs-app/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── api/
│       └── health/
│           └── route.ts
├── package.json
├── next.config.js
└── vercel.json
```

**vercel.json:**
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs"
}
```

**package.json scripts:**
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

**Deployment Commands:**
```bash
# First-time setup
vercel link
vercel env add NEXT_PUBLIC_APP_NAME
# Value: My App

# Deploy to preview
vercel
# Output: https://my-nextjs-app-abc123.vercel.app

# Deploy to production
vercel --prod
# Output: https://my-nextjs-app.vercel.app
```

**Expected Output:**
```
Vercel CLI 33.x.x
🔍  Inspect: https://vercel.com/my-team/my-nextjs-app/abc123
✅  Production: https://my-nextjs-app.vercel.app [8s]
```

**Explanation**:
1. Vercel auto-detects Next.js framework
2. Runs `npm ci` and `npm run build`
3. Deploys static assets to edge CDN
4. Configures serverless functions for API routes
5. Provisions SSL certificate automatically

### Example 2: Monorepo Deployment

**Scenario**: Deploy a Next.js app from a pnpm monorepo.

**Project Structure:**
```
monorepo/
├── apps/
│   ├── web/
│   │   ├── app/
│   │   ├── package.json
│   │   └── next.config.js
│   └── admin/
│       └── ...
├── packages/
│   ├── ui/
│   └── config/
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

**vercel.json (in root):**
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": "pnpm turbo build --filter=web",
  "installCommand": "pnpm install",
  "framework": "nextjs",
  "outputDirectory": "apps/web/.next"
}
```

**Or configure in Vercel Dashboard**:
- Root Directory: `apps/web`
- Build Command: `cd ../.. && pnpm turbo build --filter=web`
- Install Command: `pnpm install`

**Deployment:**
```bash
# Deploy from monorepo root
cd monorepo
vercel --prod
```

**Expected Output:**
```
Vercel CLI 33.x.x
🔍  Inspect: https://vercel.com/my-team/web/abc123
✅  Production: https://web-myteam.vercel.app [45s]
```

**Explanation**:
1. Vercel detects monorepo structure
2. Uses Turborepo for efficient builds
3. Only rebuilds affected packages
4. Caches build artifacts between deployments

## Edge Cases

### Case 1: Build Timeout

**Scenario**: Large Next.js application exceeds default build timeout.

**Symptoms**:
- Build fails with "Build exceeded maximum duration"
- Timeout after 45 minutes (free tier) or 2 hours (pro)

**Handling Strategy**:
```json
// vercel.json
{
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 60
    }
  },
  "build": {
    "env": {
      "NEXT_TELEMETRY_DISABLED": "1"
    }
  }
}
```

```javascript
// next.config.js - optimize build
/** @type {import('next').NextConfig} */
const nextConfig = {
  swcMinify: true,
  experimental: {
    optimizePackageImports: ['@mui/icons-material', 'lodash'],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
```

**Prevention**:
- Upgrade to Pro plan for longer timeouts
- Optimize dependencies and bundle size
- Use `experimental.optimizePackageImports`
- Enable build caching with Turborepo

### Case 2: Environment Variable Not Available

**Scenario**: Runtime environment variable undefined in production.

**Symptoms**:
- `process.env.MY_VAR` returns `undefined`
- Works locally but fails on Vercel

**Handling Strategy**:
```typescript
// lib/env.ts - Runtime validation
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_API_URL: z.string().url(),
  API_SECRET: z.string().min(32),
});

function validateEnv() {
  const parsed = envSchema.safeParse(process.env);
  
  if (!parsed.success) {
    console.error('Invalid environment variables:', parsed.error.flatten());
    throw new Error('Invalid environment configuration');
  }
  
  return parsed.data;
}

export const env = validateEnv();
```

```bash
# Verify environment variables are set
vercel env ls

# Pull latest environment to local
vercel env pull .env.local
```

**Prevention**:
- Use Zod to validate environment at build time
- Prefix client-side variables with `NEXT_PUBLIC_`
- Check environment selection when adding variables
- Use `vercel env pull` to sync local development

## Troubleshooting

### Issue 1: 404 on Dynamic Routes

**Symptom**:
```
404: This page could not be found.
```
on routes like `/products/[id]`

**Possible Causes**:
1. Missing generateStaticParams for static export
2. Incorrect file naming for App Router
3. Route not exported correctly

**Solution**:
```typescript
// app/products/[id]/page.tsx
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({
    id: product.id.toString(),
  }));
}

export default async function ProductPage({ 
  params 
}: { 
  params: { id: string } 
}) {
  const product = await getProduct(params.id);
  
  if (!product) {
    notFound();
  }
  
  return <ProductDetails product={product} />;
}
```

**Verification**: 
```bash
npm run build
# Check for generated routes in output
```

### Issue 2: Serverless Function Cold Start

**Symptom**:
First request to API route takes 3-5 seconds

**Possible Causes**:
1. Large function bundle size
2. Heavy initialization code
3. Database connection on every request

**Solution**:
```typescript
// lib/db.ts - Connection pooling
import { Pool } from 'pg';

// Reuse connection across invocations
const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
};

export const pool = globalForDb.pool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1, // Single connection for serverless
});

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pool = pool;
}
```

```json
// vercel.json - Keep functions warm
{
  "crons": [
    {
      "path": "/api/health",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

**Verification**: Check function size in Vercel dashboard under Deployments > Functions

### Issue 3: Preview Deployment SSL Error

**Symptom**:
```
SSL_ERROR_RX_RECORD_TOO_LONG
```
on preview deployments

**Possible Causes**:
1. Incorrect NEXT_PUBLIC_* URLs in preview
2. Hardcoded production URLs
3. Mixed HTTP/HTTPS content

**Solution**:
```typescript
// lib/config.ts - Environment-aware URLs
export function getBaseUrl() {
  if (typeof window !== 'undefined') {
    return '';
  }
  
  // Vercel preview URL
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  
  // Production URL
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }
  
  return 'http://localhost:3000';
}
```

Set different environment per deployment type in Vercel Dashboard.

## Best Practices

### 1. Use Preview Deployments for Code Review

**Why**: Enables visual review and testing before production merge.

**How**:
```json
// vercel.json
{
  "github": {
    "autoJobCancelation": true,
    "silent": false
  }
}
```

Configure in project settings:
- Enable "Comment on Pull Request"
- Enable "Update Pull Request Checks"

**Anti-pattern to avoid**:
```bash
# DO NOT deploy directly to production without preview
vercel --prod
# Always preview first
vercel  # Creates preview URL
```

**Production Impact**: Catches bugs before production, enables stakeholder review

### 2. Implement Proper Environment Separation

**Why**: Prevents production secrets from leaking, enables safe testing.

**How**:
```bash
# Production secrets
vercel env add DATABASE_URL --environment production
vercel env add API_SECRET --environment production

# Preview/staging secrets
vercel env add DATABASE_URL --environment preview
# Use staging database URL

# Development
vercel env add DATABASE_URL --environment development
```

```typescript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    ENVIRONMENT: process.env.VERCEL_ENV || 'development',
  },
};
```

**Anti-pattern to avoid**:
```bash
# DO NOT share production credentials with preview
vercel env add DATABASE_URL  # Applied to all environments
```

**Production Impact**: Security isolation, safe testing with production-like data

### 3. Configure Proper Caching Headers

**Why**: Improves performance and reduces serverless function invocations.

**How**:
```json
// vercel.json
{
  "headers": [
    {
      "source": "/api/public/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "s-maxage=60, stale-while-revalidate=300"
        }
      ]
    },
    {
      "source": "/_next/static/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

```typescript
// app/api/products/route.ts
export async function GET() {
  const products = await getProducts();
  
  return Response.json(products, {
    headers: {
      'Cache-Control': 's-maxage=60, stale-while-revalidate=300',
    },
  });
}
```

**Anti-pattern to avoid**:
```typescript
// DO NOT disable caching without reason
return Response.json(data, {
  headers: { 'Cache-Control': 'no-store' },  // Only for truly dynamic data
});
```

**Production Impact**: Faster response times, reduced costs, better scalability

## Success Criteria

**Functional Requirements:**
- [ ] Application deploys successfully to production
- [ ] Preview deployments work for pull requests
- [ ] Environment variables are properly configured per environment
- [ ] Custom domain resolves with valid SSL certificate
- [ ] API routes respond correctly in production

**Non-Functional Requirements:**
- [ ] Build time under 5 minutes for standard deployments
- [ ] Cold start time under 1 second for serverless functions
- [ ] SSL certificate auto-renews without intervention
- [ ] Rollback capability to previous deployments

**Code Quality:**
- [ ] vercel.json validates against schema
- [ ] Environment validation passes at build time
- [ ] No hardcoded production URLs in codebase

**Validation Commands:**
```bash
# Verify deployment status
vercel ls

# Check domain configuration
vercel domains ls

# Verify environment variables
vercel env ls

# Test production endpoint
curl -I https://your-app.vercel.app
# Expect: HTTP/2 200
```

## References

### Official Documentation
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js on Vercel](https://vercel.com/docs/frameworks/nextjs)
- [Vercel CLI Reference](https://vercel.com/docs/cli)

### Additional Reading
- [Vercel Deployment Best Practices](https://vercel.com/docs/concepts/deployments/overview)
- [Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Custom Domains](https://vercel.com/docs/concepts/projects/domains)

### Related Skills
- [vercel-edge-functions](../vercel-edge-functions/SKILL.md)
- [nextjs-15-app-router](../nextjs-15-app-router/SKILL.md)
- [github-actions-workflows](../github-actions-workflows/SKILL.md)
