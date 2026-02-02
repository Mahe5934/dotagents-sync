---
name: e2e-ci-integration
description: Integrate end-to-end tests into CI/CD pipelines. Covers Playwright/Cypress in GitHub Actions, test parallelization, artifact storage, and failure debugging. Use when setting up E2E tests in CI or optimizing test execution time.
license: Apache-2.0
compatibility: Designed for Claude Code. Works with GitHub Actions, GitLab CI, or other CI platforms.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: testing
  runtime: nodejs
  platform: multi
  tags: [e2e, ci-cd, github-actions, playwright, testing]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# E2E CI Integration

## When to use this skill

Use this skill to run end-to-end tests reliably in CI/CD pipelines.

**Primary Use Cases:**
- Running Playwright tests in GitHub Actions
- Setting up test parallelization
- Storing test artifacts (screenshots, videos)
- Debugging CI test failures
- Optimizing CI test execution time

**Trigger Keywords:**
e2e ci, playwright ci, github actions e2e, test parallelization, ci artifacts, test sharding

**Related Skills:**
- `playwright-e2e-testing` - Playwright test patterns
- `github-actions-workflows` - CI workflow basics
- `test-coverage-strategies` - Coverage in CI

---

## Prerequisites

- Playwright or Cypress installed
- GitHub Actions, GitLab CI, or other CI platform
- Application deployable in CI environment

---

## Instructions

### Step 1: Configure Playwright for CI

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html']],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: process.env.CI
    ? undefined
    : {
        command: 'npm run dev',
        url: 'http://localhost:3000',
        reuseExistingServer: true,
      },
});
```

### Step 2: Create GitHub Actions Workflow

```yaml
# .github/workflows/e2e.yml
name: E2E Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 30

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Build application
        run: npm run build

      - name: Start server
        run: npm run start &
        env:
          NODE_ENV: production

      - name: Wait for server
        run: npx wait-on http://localhost:3000 --timeout 60000

      - name: Run E2E tests
        run: npx playwright test
        env:
          BASE_URL: http://localhost:3000

      - name: Upload test artifacts
        uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
```

### Step 3: Implement Test Sharding

```yaml
# .github/workflows/e2e-sharded.yml
name: E2E Tests (Sharded)

on:
  push:
    branches: [main]

jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    strategy:
      fail-fast: false
      matrix:
        shard: [1/4, 2/4, 3/4, 4/4]

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run build
      - run: npm run start &
      - run: npx wait-on http://localhost:3000

      - name: Run E2E tests (shard ${{ matrix.shard }})
        run: npx playwright test --shard ${{ matrix.shard }}

      - name: Upload blob report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: blob-report-${{ strategy.job-index }}
          path: blob-report/
          retention-days: 1

  merge-reports:
    needs: e2e
    runs-on: ubuntu-latest
    if: always()
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4

      - name: Download blob reports
        uses: actions/download-artifact@v4
        with:
          pattern: blob-report-*
          merge-multiple: true
          path: all-blob-reports

      - name: Merge reports
        run: npx playwright merge-reports --reporter html ./all-blob-reports

      - name: Upload merged report
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
```

### Step 4: Handle Deployment Previews

```yaml
# Test against Vercel preview deployments
name: E2E on Preview

on:
  deployment_status:

jobs:
  e2e:
    if: github.event.deployment_status.state == 'success'
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install --with-deps

      - name: Run E2E against preview
        run: npx playwright test
        env:
          BASE_URL: ${{ github.event.deployment_status.target_url }}

      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

### Step 5: Debug CI Failures

```yaml
# Enable trace and video on failure
- name: Run E2E tests
  run: |
    npx playwright test \
      --trace on-first-retry \
      --video on-first-retry \
      --screenshot on

# Download and view traces locally
- uses: actions/download-artifact@v4
  with:
    name: playwright-report

# View trace
npx playwright show-trace trace.zip
```

---

## Examples

### Example 1: Multi-Browser Matrix

```yaml
jobs:
  e2e:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        browser: [chromium, firefox, webkit]

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install --with-deps ${{ matrix.browser }}

      - name: Run tests (${{ matrix.browser }})
        run: npx playwright test --project=${{ matrix.browser }}
```

### Example 2: Scheduled Smoke Tests

```yaml
name: Nightly E2E

on:
  schedule:
    - cron: '0 2 * * *'  # 2 AM UTC daily

jobs:
  smoke:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install --with-deps

      - name: Run smoke tests against production
        run: npx playwright test --grep @smoke
        env:
          BASE_URL: https://myapp.com

      - name: Notify on failure
        if: failure()
        uses: slackapi/slack-github-action@v1
        with:
          channel-id: 'C123ABC'
          slack-message: 'Nightly smoke tests failed! Check ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}'
```

---

## Edge Cases

### Case 1: Container-based Tests

```yaml
jobs:
  e2e:
    runs-on: ubuntu-latest
    container:
      image: mcr.microsoft.com/playwright:v1.40.0-focal

    steps:
      - uses: actions/checkout@v4
      # Browsers pre-installed in container
      - run: npm ci
      - run: npx playwright test
```

### Case 2: Database Seeding

```yaml
- name: Setup test database
  run: |
    docker-compose -f docker-compose.test.yml up -d
    npm run db:migrate
    npm run db:seed

- name: Run E2E tests
  run: npx playwright test
  env:
    DATABASE_URL: postgresql://test:test@localhost:5432/testdb

- name: Cleanup
  if: always()
  run: docker-compose -f docker-compose.test.yml down
```

---

## Troubleshooting

### Issue: Tests timeout in CI

**Solution:** Increase timeouts and add retries:
```typescript
test.setTimeout(60000);
retries: 2,
```

### Issue: Browser installation fails

**Solution:** Use system dependencies:
```yaml
- run: npx playwright install --with-deps
```

### Issue: Flaky tests only in CI

**Solution:** Add trace capture for debugging:
```typescript
trace: 'on',
video: 'on',
```

---

## Best Practices

1. **Use retries in CI**: Handle transient failures
2. **Capture artifacts on failure**: Screenshots, videos, traces
3. **Shard for speed**: Parallelize across runners
4. **Test preview deployments**: Catch issues before merge
5. **Separate smoke from full suite**: Fast feedback for PRs

---

## Success Criteria

- [ ] E2E tests run on every PR
- [ ] Artifacts captured on failure
- [ ] Test time under 15 minutes
- [ ] No flaky tests
- [ ] Multi-browser coverage

---

## References

- [Playwright CI](https://playwright.dev/docs/ci)
- [GitHub Actions Playwright](https://playwright.dev/docs/ci-intro)
- [Test Sharding](https://playwright.dev/docs/test-sharding)
