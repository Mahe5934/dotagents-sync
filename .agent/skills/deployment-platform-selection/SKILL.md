---
name: deployment-platform-selection
description: Decision matrix for selecting deployment platforms (Vercel, Cloudflare, AWS, Fly.io, Railway). Helps choose the right hosting solution based on project requirements, budget, and technical constraints.
license: Apache-2.0
compatibility: Designed for Claude Code. Platform-agnostic decision guide.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: decision
  runtime: multi
  platform: multi
  tags: [deployment, platform, decision-matrix, hosting, infrastructure]
allowed-tools: Read Write
---

# Deployment Platform Selection

## When to use this skill

Use when choosing a deployment platform for your application.

**Primary Use Cases:**
- Selecting hosting for new projects
- Migrating between platforms
- Evaluating cost vs features tradeoffs
- Matching platform to application type

**Trigger Keywords:**
Which hosting, deployment platform, Vercel vs, Cloudflare vs, where to deploy, hosting comparison

## Decision Matrix

### Quick Selection Guide

| Requirement | Best Platform |
|-------------|---------------|
| Next.js app | **Vercel** |
| Edge-first API | **Cloudflare Workers** |
| Docker containers | **Fly.io** |
| Full-stack + DB | **Railway** |
| Enterprise scale | **AWS/GCP/Azure** |
| Static sites | **Cloudflare Pages** |

### Platform Comparison

#### Vercel
**Best for**: Next.js, React, serverless

**Pros**:
- Zero-config Next.js deployment
- Preview deployments on PR
- Edge Functions support
- Excellent DX

**Cons**:
- Expensive at scale
- Limited to serverless
- No persistent processes

**Pricing**: Free tier, $20/mo Pro

---

#### Cloudflare Workers
**Best for**: Edge APIs, global latency

**Pros**:
- Fastest cold starts (<10ms)
- Global edge network
- KV, D1, R2 storage
- Generous free tier

**Cons**:
- Limited CPU time (10ms free)
- No Node.js APIs
- Learning curve

**Pricing**: Free tier generous, $5/mo for more

---

#### Fly.io
**Best for**: Docker, global distribution

**Pros**:
- Run any Docker container
- Multi-region deployment
- Persistent volumes
- Built-in Postgres

**Cons**:
- More complex setup
- Requires Docker knowledge
- Cold starts on scale-to-zero

**Pricing**: Pay-as-you-go, free tier

---

#### Railway
**Best for**: Full-stack apps, simplicity

**Pros**:
- Zero-config from Git
- Managed databases
- Simple pricing
- Great DX

**Cons**:
- Limited regions
- No edge functions
- Smaller ecosystem

**Pricing**: $5/mo + usage

---

#### AWS (Lambda/ECS)
**Best for**: Enterprise, complex architectures

**Pros**:
- Full infrastructure control
- Extensive services
- Enterprise features
- Global scale

**Cons**:
- Complex setup
- Steep learning curve
- Unpredictable costs

**Pricing**: Pay-as-you-go

## Decision Flowchart

```
Is it a Next.js app?
├─ Yes → Use Vercel
└─ No
   ├─ Need global edge (<50ms)?
   │  ├─ Yes → Use Cloudflare Workers
   │  └─ No
   │     ├─ Need Docker/persistent processes?
   │     │  ├─ Yes → Use Fly.io
   │     │  └─ No
   │     │     ├─ Need managed database?
   │     │     │  ├─ Yes → Use Railway
   │     │     │  └─ No
   │     │     │     └─ Enterprise/complex?
   │     │     │        ├─ Yes → Use AWS/GCP
   │     │     │        └─ No → Use Railway/Render
```

## Cost Comparison (Monthly)

| Traffic Level | Vercel | CF Workers | Fly.io | Railway |
|---------------|--------|------------|--------|---------|
| Hobby | Free | Free | ~$5 | $5 |
| Small | $20 | $5 | ~$15 | ~$20 |
| Medium | $100+ | $25 | ~$50 | ~$50 |
| Large | Custom | $100+ | ~$200 | ~$200 |

## Instructions

### Step 1: Identify Application Type

- **Static site**: Cloudflare Pages, Vercel
- **SSR/Next.js**: Vercel
- **API-only**: Cloudflare Workers, Fly.io
- **Full-stack**: Railway, Fly.io
- **Microservices**: AWS, Fly.io

### Step 2: Evaluate Requirements

```
[ ] Need preview deployments?
[ ] Need edge/low latency?
[ ] Need persistent processes?
[ ] Need managed database?
[ ] Need specific regions/compliance?
[ ] Budget constraints?
```

### Step 3: Match to Platform

Use decision matrix above to select platform.

## Best Practices

1. **Start simple** - Railway/Vercel for MVPs
2. **Consider migration path** - Don't lock in early
3. **Test free tiers** - Validate before committing
4. **Monitor costs** - Set up billing alerts

## Success Criteria

- [ ] Platform matches application type
- [ ] Budget requirements met
- [ ] Required features available
- [ ] Migration path exists if needed

## References

- [Vercel Pricing](https://vercel.com/pricing)
- [Cloudflare Workers](https://workers.cloudflare.com/)
- [Fly.io](https://fly.io/)
- [Railway](https://railway.app/)
