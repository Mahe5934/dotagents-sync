---
name: github-actions-workflows
description: Automate CI/CD with GitHub Actions workflows for testing, building, and deploying applications. Covers workflow syntax, job configuration, matrix builds, and secrets management. Use when setting up continuous integration and deployment pipelines.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires GitHub repository and Actions enabled.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: github
  category: infrastructure
  runtime: multi
  platform: github
  tags: [github-actions, ci-cd, automation, workflows, testing, deployment]
allowed-tools: Bash(git:*) Bash(gh:*) Read Write
---

# GitHub Actions Workflows

## When to use this skill

Use when setting up CI/CD pipelines with GitHub Actions.

**Primary Use Cases:**
- Automating test runs on pull requests
- Building and publishing Docker images
- Deploying to cloud platforms
- Running linting and type checking
- Release automation and versioning

**Trigger Keywords:**
GitHub Actions, CI/CD, workflows, automated testing, continuous integration, deployment pipeline

**Related Skills:**
- `github-actions-caching` - Optimize workflow speed
- `vercel-nextjs-deployment` - Deploy to Vercel

## Prerequisites

### Required Setup
- GitHub repository with Actions enabled
- Secrets configured for deployment targets
- Repository write permissions

## Instructions

### Step 1: Create Basic CI Workflow

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linting
        run: npm run lint
      
      - name: Run type check
        run: npm run typecheck
      
      - name: Run tests
        run: npm test -- --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          token: ${{ secrets.CODECOV_TOKEN }}
```

### Step 2: Add Build and Deploy

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run build
      
      - name: Upload build artifact
        uses: actions/upload-artifact@v4
        with:
          name: build
          path: dist/
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: production
    
    steps:
      - name: Download build
        uses: actions/download-artifact@v4
        with:
          name: build
          path: dist/
      
      - name: Deploy to server
        env:
          SSH_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
        run: |
          mkdir -p ~/.ssh
          echo "$SSH_KEY" > ~/.ssh/id_rsa
          chmod 600 ~/.ssh/id_rsa
          rsync -avz dist/ user@server:/app/
```

### Step 3: Matrix Testing

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
        node: [18, 20]
    
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
      - run: npm ci
      - run: npm test
```

### Step 4: Docker Build and Push

```yaml
# .github/workflows/docker.yml
name: Docker

on:
  push:
    tags: ['v*']

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Login to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: |
            myapp:latest
            myapp:${{ github.ref_name }}
```

## Examples

### Example 1: PR Checks

```yaml
name: PR Checks

on: pull_request

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
```

### Example 2: Scheduled Job

```yaml
name: Nightly Build

on:
  schedule:
    - cron: '0 0 * * *'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run build
```

## Edge Cases

### Case 1: Workflow Concurrency
**Handling**: Cancel in-progress runs on new push.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

### Case 2: Conditional Steps
**Handling**: Use `if` conditions.

```yaml
- name: Deploy
  if: github.ref == 'refs/heads/main'
  run: npm run deploy
```

## Troubleshooting

### Issue: Workflow not triggering
**Solution**: Check branch names and event types in `on:` section.

### Issue: Secret not available
**Solution**: Verify secret name and environment scope.

## Best Practices

1. **Use specific action versions** - `@v4` not `@main`
2. **Cache dependencies** - Faster builds
3. **Use environments** - Separate production/staging
4. **Limit permissions** - Principle of least privilege

## Success Criteria

- [ ] Workflow runs on push/PR
- [ ] Tests pass before merge
- [ ] Deployment triggers only on main
- [ ] Secrets properly secured

## References

- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)
