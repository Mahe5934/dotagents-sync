---
name: production-readiness-gate
description: Meta-skill for validating production readiness before deployment. Covers security checks, performance validation, monitoring setup, and deployment prerequisites. Use when preparing applications for production release.
license: Apache-2.0
compatibility: Designed for Claude Code. Works with any web application.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [production, readiness, checklist, deployment, meta-skill]
allowed-tools: Bash(npm:*) Read Write
---

# Production Readiness Gate

## When to use this skill

Use before deploying applications to production.

**Primary Use Cases:**
- Pre-deployment validation
- Production checklist verification
- Security audit before release
- Performance validation
- Monitoring setup verification

**Trigger Keywords:**
Production ready, deployment checklist, pre-production, release validation, go-live checklist

**Related Skills:**
- `security-boundary-validation` - Security checks
- `observability-coverage-audit` - Monitoring validation

## Instructions

### Step 1: Security Checklist

```markdown
## Security Readiness

### Authentication & Authorization
- [ ] Auth implemented and tested
- [ ] Session management secure
- [ ] Password hashing (bcrypt/argon2)
- [ ] JWT secrets rotated

### Data Protection
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (output encoding)
- [ ] CSRF tokens implemented

### Infrastructure
- [ ] HTTPS enforced
- [ ] Security headers configured (HSTS, CSP)
- [ ] Secrets in environment variables
- [ ] No sensitive data in logs
```

### Step 2: Performance Checklist

```markdown
## Performance Readiness

### Frontend
- [ ] Bundle size < 200KB (gzipped)
- [ ] Lighthouse score > 90
- [ ] Core Web Vitals passing
- [ ] Images optimized
- [ ] Code splitting implemented

### Backend
- [ ] Response times < 200ms (p95)
- [ ] Database queries optimized
- [ ] Caching implemented
- [ ] Connection pooling configured

### Load Testing
- [ ] Load test completed
- [ ] Autoscaling tested
- [ ] Rate limiting configured
```

### Step 3: Monitoring Checklist

```markdown
## Monitoring Readiness

### Logging
- [ ] Structured logging enabled
- [ ] Log levels configured
- [ ] Log aggregation setup
- [ ] No sensitive data in logs

### Metrics
- [ ] Health check endpoint exists
- [ ] Key metrics tracked
- [ ] Dashboards created
- [ ] Baseline metrics recorded

### Alerting
- [ ] Error rate alerts configured
- [ ] Latency alerts configured
- [ ] On-call rotation defined
- [ ] Runbooks documented
```

### Step 4: Deployment Checklist

```markdown
## Deployment Readiness

### Configuration
- [ ] Environment variables documented
- [ ] Production config separate from dev
- [ ] Feature flags configured
- [ ] Rollback plan documented

### Database
- [ ] Migrations tested
- [ ] Backup configured
- [ ] Connection string secure
- [ ] Rollback migrations ready

### Infrastructure
- [ ] SSL certificates valid
- [ ] DNS configured
- [ ] CDN configured
- [ ] Scaling limits set
```

### Step 5: Automated Validation

```bash
#!/bin/bash
# production-readiness-check.sh

echo "=== Production Readiness Check ==="

# Security
echo "Checking security..."
npm audit --audit-level=high
[[ $? -eq 0 ]] && echo "✓ No high vulnerabilities" || echo "✗ Security issues found"

# Build
echo "Checking build..."
npm run build
[[ $? -eq 0 ]] && echo "✓ Build successful" || exit 1

# Tests
echo "Running tests..."
npm test
[[ $? -eq 0 ]] && echo "✓ Tests passing" || exit 1

# Type check
echo "Type checking..."
npm run typecheck
[[ $? -eq 0 ]] && echo "✓ Types valid" || exit 1

# Lint
echo "Linting..."
npm run lint
[[ $? -eq 0 ]] && echo "✓ Lint passing" || exit 1

echo "=== All checks passed ==="
```

## Examples

### Example 1: CI Gate

```yaml
# .github/workflows/production-gate.yml
name: Production Gate

on:
  push:
    branches: [main]

jobs:
  gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - run: npm ci
      - run: npm audit --audit-level=high
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test -- --coverage
      - run: npm run build
      
      - name: Check bundle size
        run: |
          SIZE=$(du -sb dist | cut -f1)
          if [ $SIZE -gt 5000000 ]; then
            echo "Bundle too large: $SIZE bytes"
            exit 1
          fi
```

### Example 2: Health Check Endpoint

```typescript
// app/api/health/route.ts
export async function GET() {
  const checks = {
    database: await checkDatabase(),
    redis: await checkRedis(),
    external: await checkExternalServices(),
  };
  
  const healthy = Object.values(checks).every(c => c.status === 'ok');
  
  return Response.json({
    status: healthy ? 'healthy' : 'unhealthy',
    checks,
    timestamp: new Date().toISOString(),
  }, { status: healthy ? 200 : 503 });
}
```

## Edge Cases

### Case 1: Partial Outage
**Handling**: Implement circuit breakers, graceful degradation.

### Case 2: Database Migration Failure
**Handling**: Test migrations in staging, have rollback scripts.

## Best Practices

1. **Automate checks** - Run in CI pipeline
2. **Block on failures** - No manual overrides
3. **Document exceptions** - Track accepted risks
4. **Review regularly** - Update checklist quarterly

## Success Criteria

- [ ] All automated checks pass
- [ ] Security audit completed
- [ ] Load testing completed
- [ ] Monitoring and alerting active
- [ ] Rollback tested

## References

- [Google SRE Book](https://sre.google/sre-book/table-of-contents/)
- [The Twelve-Factor App](https://12factor.net/)
