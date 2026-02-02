---
name: github-actions-caching
description: Optimize GitHub Actions workflows with caching strategies. Covers dependency caching, build artifact caching, and cache key strategies. Use when reducing CI/CD build times by caching npm, pnpm, yarn, or other dependencies.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires GitHub Actions.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: github-actions
  category: infrastructure
  runtime: multi
  platform: multi
  tags: [github-actions, caching, ci-cd, optimization, npm, build-cache]
allowed-tools: Bash(git:*) Read Write
---

# GitHub Actions Caching

## When to use this skill

Use this skill when optimizing GitHub Actions workflows with caching.

**Primary Use Cases:**
- Caching npm/pnpm/yarn dependencies
- Caching build outputs and artifacts
- Reducing workflow execution time
- Optimizing monorepo builds
- Caching Docker layers

**Trigger Keywords:**
actions/cache, GitHub Actions cache, dependency caching, npm cache, build cache, cache-hit, cache key, restore-keys, CI optimization

**Applicable Situations:**
- **Node.js Projects**: Cache node_modules
- **Monorepos**: Selective caching with Turborepo
- **Docker Builds**: Layer caching
- **Test Runs**: Cache test fixtures

**Related Skills:**
- `github-actions-workflows` - Workflow fundamentals
- `docker-multi-stage-builds` - Docker optimization

**When NOT to use:**
- Small projects with fast installs
- When cache invalidation causes issues
- Ephemeral or frequently changing dependencies

---

## Prerequisites

### Required Setup
- GitHub repository with Actions enabled
- Workflow YAML files in `.github/workflows/`

---

## Instructions

### Step 1: Basic npm Dependency Caching

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'  # Built-in caching!
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Test
        run: npm test
```

**Why**: `actions/setup-node` has built-in cache support for npm, yarn, and pnpm.

### Step 2: Advanced Cache with actions/cache

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Cache node_modules
        id: cache-deps
        uses: actions/cache@v4
        with:
          path: node_modules
          key: deps-${{ runner.os }}-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            deps-${{ runner.os }}-
      
      - name: Install dependencies
        if: steps.cache-deps.outputs.cache-hit != 'true'
        run: npm ci
      
      - name: Build
        run: npm run build
```

**Key components:**
- `path`: Directory to cache
- `key`: Unique identifier for cache
- `restore-keys`: Fallback keys if exact match not found

### Step 3: pnpm Caching

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Install pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 9
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - name: Get pnpm store directory
        shell: bash
        run: |
          echo "STORE_PATH=$(pnpm store path --silent)" >> $GITHUB_ENV
      
      - name: Cache pnpm store
        uses: actions/cache@v4
        with:
          path: ${{ env.STORE_PATH }}
          key: pnpm-${{ runner.os }}-${{ hashFiles('**/pnpm-lock.yaml') }}
          restore-keys: |
            pnpm-${{ runner.os }}-
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
```

### Step 4: Monorepo Caching with Turborepo

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Full history for change detection
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - name: Install pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 9
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      
      - name: Cache Turborepo
        uses: actions/cache@v4
        with:
          path: .turbo
          key: turbo-${{ runner.os }}-${{ github.sha }}
          restore-keys: |
            turbo-${{ runner.os }}-
      
      - name: Build with Turbo
        run: pnpm turbo run build --cache-dir=.turbo
```

### Step 5: Build Output Caching

```yaml
jobs:
  build:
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
      
      # Cache Next.js build output
      - name: Cache Next.js build
        uses: actions/cache@v4
        with:
          path: |
            .next/cache
            ${{ github.workspace }}/.next/cache
          key: nextjs-${{ runner.os }}-${{ hashFiles('**/package-lock.json') }}-${{ hashFiles('**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx') }}
          restore-keys: |
            nextjs-${{ runner.os }}-${{ hashFiles('**/package-lock.json') }}-
            nextjs-${{ runner.os }}-
      
      - name: Build
        run: npm run build
```

### Step 6: Docker Layer Caching

```yaml
jobs:
  docker:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      
      - name: Cache Docker layers
        uses: actions/cache@v4
        with:
          path: /tmp/.buildx-cache
          key: docker-${{ runner.os }}-${{ hashFiles('Dockerfile') }}
          restore-keys: |
            docker-${{ runner.os }}-
      
      - name: Build Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: false
          cache-from: type=local,src=/tmp/.buildx-cache
          cache-to: type=local,dest=/tmp/.buildx-cache-new,mode=max
      
      # Workaround for growing cache
      - name: Move cache
        run: |
          rm -rf /tmp/.buildx-cache
          mv /tmp/.buildx-cache-new /tmp/.buildx-cache
```

---

## Examples

### Example 1: Matrix Build with Shared Cache

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [18, 20, 22]
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
      
      - name: Cache dependencies
        uses: actions/cache@v4
        with:
          path: ~/.npm
          key: npm-${{ runner.os }}-node${{ matrix.node }}-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            npm-${{ runner.os }}-node${{ matrix.node }}-
            npm-${{ runner.os }}-
      
      - run: npm ci
      - run: npm test
```

### Example 2: Conditional Caching

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Restore cache
        id: cache
        uses: actions/cache/restore@v4
        with:
          path: node_modules
          key: deps-${{ hashFiles('**/package-lock.json') }}
      
      - name: Install dependencies
        if: steps.cache.outputs.cache-hit != 'true'
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      # Only save cache on main branch
      - name: Save cache
        if: github.ref == 'refs/heads/main' && steps.cache.outputs.cache-hit != 'true'
        uses: actions/cache/save@v4
        with:
          path: node_modules
          key: deps-${{ hashFiles('**/package-lock.json') }}
```

---

## Edge Cases

### Case 1: Cache Size Limits

**Handling:** GitHub caches are limited to 10GB per repository.
```yaml
# Clean old caches automatically
- name: Cleanup old caches
  if: always()
  uses: actions/github-script@v7
  with:
    script: |
      const caches = await github.rest.actions.getActionsCacheList({
        owner: context.repo.owner,
        repo: context.repo.repo,
      });
      for (const cache of caches.data.actions_caches) {
        if (Date.now() - Date.parse(cache.last_accessed_at) > 7 * 24 * 60 * 60 * 1000) {
          await github.rest.actions.deleteActionsCacheById({
            owner: context.repo.owner,
            repo: context.repo.repo,
            cache_id: cache.id,
          });
        }
      }
```

### Case 2: Cache Key Collisions

**Handling:** Include more context in cache key:
```yaml
key: deps-${{ runner.os }}-${{ runner.arch }}-${{ hashFiles('**/package-lock.json') }}-${{ github.run_id }}
```

---

## Troubleshooting

### Issue 1: Cache Not Being Restored

**Cause**: Key mismatch or cache expired (7 days unused)

**Solution:** Check cache keys match and use appropriate restore-keys.

### Issue 2: npm ci Still Running Despite Cache Hit

**Cause**: Caching npm cache directory instead of node_modules

**Solution:** Cache node_modules directly:
```yaml
path: node_modules
key: nodemod-${{ hashFiles('**/package-lock.json') }}
```

### Issue 3: Stale Dependencies from Old Cache

**Cause**: Cache key not updating when deps change

**Solution:** Include lockfile hash in key:
```yaml
key: deps-${{ hashFiles('**/package-lock.json', '**/yarn.lock') }}
```

---

## Best Practices

### 1. Use Lockfile Hash in Cache Key

```yaml
key: deps-${{ hashFiles('**/package-lock.json') }}
```

### 2. Provide Fallback restore-keys

```yaml
restore-keys: |
  deps-${{ runner.os }}-node20-
  deps-${{ runner.os }}-
```

### 3. Cache node_modules for Fastest Restore

Caching `node_modules` is faster than caching npm cache.

---

## Success Criteria

- [ ] Dependencies cached on first run
- [ ] Cache restored on subsequent runs
- [ ] Install step skipped when cache hit
- [ ] Build times reduced significantly
- [ ] Cache keys update on lockfile changes
- [ ] restore-keys provide fallback options

---

## References

### Official Documentation
- [actions/cache](https://github.com/actions/cache)
- [Caching Dependencies](https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows)
- [actions/setup-node Caching](https://github.com/actions/setup-node#caching-global-packages-data)

### Related Skills
- [github-actions-workflows](../github-actions-workflows/SKILL.md)
- [docker-multi-stage-builds](../docker-multi-stage-builds/SKILL.md)
