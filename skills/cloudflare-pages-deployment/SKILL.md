---
name: cloudflare-pages-deployment
description: Deploy static sites and full-stack applications to Cloudflare Pages. Covers build configuration, environment variables, preview deployments, and Functions integration. Use when deploying JAMstack or Next.js apps to Cloudflare.
license: Apache-2.0
compatibility: Cloudflare Pages, Next.js 14+, Astro, SvelteKit
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: deployment
  platform: cloudflare
  tags: [cloudflare, pages, deployment, jamstack, edge]
allowed-tools: Bash(npm:*) Bash(wrangler:*) Read Write
---

# Cloudflare Pages Deployment

## When to use this skill

Use when deploying static sites or full-stack applications to Cloudflare Pages with global CDN distribution.

**Primary Use Cases:**
- Static site hosting (Astro, Hugo, Jekyll)
- Full-stack Next.js/SvelteKit apps
- Preview deployments for PRs
- Edge-first applications

**Trigger Keywords:** Cloudflare Pages, Pages deployment, Cloudflare hosting, wrangler pages

## Prerequisites

```bash
npm install -D wrangler
npx wrangler login
```

## Instructions

### Step 1: Project Configuration

```toml
# wrangler.toml
name = "my-app"
pages_build_output_dir = "./dist"

[vars]
API_URL = "https://api.example.com"

[[kv_namespaces]]
binding = "CACHE"
id = "your-kv-id"
```

### Step 2: Build Configuration

```json
// package.json
{
  "scripts": {
    "build": "next build",
    "deploy": "wrangler pages deploy .next",
    "preview": "wrangler pages dev .next"
  }
}
```

### Step 3: Pages Functions

```typescript
// functions/api/[[route]].ts
export const onRequest: PagesFunction = async (context) => {
  const { request, env, params } = context;
  
  return new Response(JSON.stringify({ 
    path: params.route,
    data: 'Hello from Edge'
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
};
```

### Step 4: Environment Variables

```bash
# Set production secrets
wrangler pages secret put DATABASE_URL

# Set preview environment variables
wrangler pages secret put DATABASE_URL --env preview
```

### Step 5: Deploy

```bash
# Deploy to production
wrangler pages deploy ./dist --project-name=my-app

# Deploy preview branch
wrangler pages deploy ./dist --branch=feature-x
```

### Step 6: GitHub Integration

```yaml
# .github/workflows/deploy.yml
name: Deploy to Cloudflare Pages
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci && npm run build
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          command: pages deploy ./dist --project-name=my-app
```

## Best Practices

1. **Use preview deployments** - Automatic for each PR
2. **Set environment per branch** - Different configs for staging/prod
3. **Leverage KV for caching** - Edge-native key-value store
4. **Keep Functions lightweight** - Fast cold starts

## Success Criteria

- [ ] Build completes successfully
- [ ] Preview deployments work
- [ ] Environment variables configured
- [ ] Custom domain set up

## References

- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Pages Functions](https://developers.cloudflare.com/pages/functions/)
