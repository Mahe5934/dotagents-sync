---
name: test-coverage-strategies
description: Code coverage strategies for TypeScript and JavaScript projects. Covers coverage metrics, thresholds, reporter configuration, and coverage improvement techniques. Use when setting up coverage reporting, defining coverage goals, or improving test coverage.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Vitest, Jest, or c8 for coverage.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: testing
  runtime: nodejs
  platform: multi
  tags: [coverage, testing, metrics, quality, code-quality]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Test Coverage Strategies

## When to use this skill

Use this skill when implementing code coverage metrics and defining coverage requirements.

**Primary Use Cases:**
- Setting up coverage reporting
- Defining coverage thresholds for CI
- Identifying untested code paths
- Improving coverage systematically
- Configuring coverage reporters

**Trigger Keywords:**
code coverage, test coverage, coverage report, coverage threshold, uncovered lines, c8, istanbul, v8 coverage

**Related Skills:**
- `vitest-unit-testing` - Unit test coverage
- `vitest-integration-testing` - Integration coverage
- `e2e-ci-integration` - CI coverage enforcement

---

## Prerequisites

```bash
# For Vitest
npm install --save-dev @vitest/coverage-v8@^1.6.0

# For standalone c8
npm install --save-dev c8@^9.0.0
```

---

## Instructions

### Step 1: Configure Coverage Provider

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8', // or 'istanbul'
      enabled: true,
      reporter: ['text', 'html', 'json', 'lcov'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
        'src/test/**',
        'src/mocks/**',
        'src/**/*.d.ts',
      ],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },
  },
});
```

### Step 2: Set Coverage Thresholds

```typescript
// Recommended thresholds by project maturity
const thresholds = {
  // New projects - start achievable
  new: {
    statements: 60,
    branches: 50,
    functions: 60,
    lines: 60,
  },
  // Established projects
  established: {
    statements: 80,
    branches: 75,
    functions: 80,
    lines: 80,
  },
  // Critical/mature projects
  critical: {
    statements: 90,
    branches: 85,
    functions: 90,
    lines: 90,
  },
};
```

```typescript
// vitest.config.ts - Per-file thresholds
coverage: {
  thresholds: {
    // Global thresholds
    statements: 80,
    branches: 75,
    // Per-file thresholds
    'src/critical/**/*.ts': {
      statements: 95,
      branches: 90,
    },
    // Allow lower coverage for specific files
    'src/legacy/**/*.ts': {
      statements: 50,
    },
  },
}
```

### Step 3: Generate Reports

```bash
# Run tests with coverage
npx vitest run --coverage

# Coverage report types:
# text    - Console output
# html    - Interactive HTML report
# json    - Machine-readable JSON
# lcov    - For CI integrations (Codecov, SonarQube)
# cobertura - Jenkins compatible
```

```json
// package.json scripts
{
  "scripts": {
    "test": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:coverage:html": "vitest run --coverage && open coverage/index.html"
  }
}
```

### Step 4: Analyze Coverage Reports

```typescript
// Understanding coverage metrics

// Statement Coverage - executed statements
function example(a: number) {
  const x = a + 1;    // Statement 1
  if (x > 5) {        // Statement 2
    return x * 2;     // Statement 3 (may be uncovered)
  }
  return x;           // Statement 4
}

// Branch Coverage - decision paths taken
function branches(a: boolean, b: boolean) {
  if (a && b) {       // 4 branches: TT, TF, FT, FF
    return 'both';
  }
  return 'not both';
}

// Function Coverage - functions called
function unused() {   // Uncovered if never called
  return 'never used';
}

// Line Coverage - lines executed
function multiLine() {
  return 'a' +       // Line 1
    'b' +            // Line 2
    'c';             // Line 3
}
```

### Step 5: Improve Coverage Systematically

```typescript
// Strategy 1: Cover edge cases
describe('divide', () => {
  it('divides positive numbers', () => {
    expect(divide(10, 2)).toBe(5);
  });

  // Add edge case tests
  it('handles zero divisor', () => {
    expect(() => divide(10, 0)).toThrow();
  });

  it('handles negative numbers', () => {
    expect(divide(-10, 2)).toBe(-5);
  });

  it('handles decimal results', () => {
    expect(divide(7, 2)).toBe(3.5);
  });
});

// Strategy 2: Test error paths
describe('fetchUser', () => {
  it('returns user on success', async () => {
    const user = await fetchUser('123');
    expect(user).toBeDefined();
  });

  // Cover error branches
  it('throws on network error', async () => {
    await expect(fetchUser('invalid')).rejects.toThrow();
  });

  it('handles 404 response', async () => {
    await expect(fetchUser('not-found')).rejects.toThrow('User not found');
  });
});
```

---

## Examples

### Example 1: CI Coverage Enforcement

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - run: npm ci
      - run: npm run test:coverage

      # Upload to Codecov
      - uses: codecov/codecov-action@v4
        with:
          files: ./coverage/lcov.info
          fail_ci_if_error: true

      # Or fail on threshold
      - name: Check coverage
        run: |
          COVERAGE=$(cat coverage/coverage-summary.json | jq '.total.statements.pct')
          if (( $(echo "$COVERAGE < 80" | bc -l) )); then
            echo "Coverage $COVERAGE% is below 80%"
            exit 1
          fi
```

### Example 2: Coverage Trend Tracking

```typescript
// scripts/coverage-report.ts
import fs from 'fs';

interface CoverageData {
  date: string;
  statements: number;
  branches: number;
  functions: number;
  lines: number;
}

const summary = JSON.parse(
  fs.readFileSync('coverage/coverage-summary.json', 'utf-8')
);

const report: CoverageData = {
  date: new Date().toISOString(),
  statements: summary.total.statements.pct,
  branches: summary.total.branches.pct,
  functions: summary.total.functions.pct,
  lines: summary.total.lines.pct,
};

// Append to history
const historyPath = 'coverage/history.json';
const history = fs.existsSync(historyPath)
  ? JSON.parse(fs.readFileSync(historyPath, 'utf-8'))
  : [];

history.push(report);
fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));

console.log('Coverage report:', report);
```

---

## Edge Cases

### Case 1: Ignoring Uncoverable Code

```typescript
// istanbul ignore comment patterns
function unreachableCode() {
  /* istanbul ignore next */
  if (process.env.NODE_ENV === 'impossible') {
    return 'never reached';
  }

  /* c8 ignore start */
  // Legacy code section
  if (oldCondition) {
    legacyBehavior();
  }
  /* c8 ignore stop */
}
```

### Case 2: Dynamic Imports

```typescript
// Ensure dynamic imports are covered
it('loads module dynamically', async () => {
  const { util } = await import('./dynamicModule');
  expect(util).toBeDefined();
});
```

---

## Troubleshooting

### Issue: Coverage lower than expected

**Solution:** Check excluded files and source maps:
```typescript
coverage: {
  all: true, // Include all files, even untested
  include: ['src/**/*.ts'],
}
```

### Issue: TypeScript files not covered

**Solution:** Ensure source maps are generated and included.

---

## Best Practices

1. **Set realistic thresholds**: Start achievable, increase over time
2. **Don't chase 100%**: Diminishing returns after 80-90%
3. **Focus on critical paths**: Higher coverage for business logic
4. **Review coverage trends**: Track changes over time
5. **Exclude test files**: Don't inflate coverage with test code

---

## Success Criteria

- [ ] Coverage reports generated
- [ ] Thresholds defined and enforced
- [ ] CI fails on coverage drop
- [ ] Critical code has high coverage
- [ ] Coverage trends tracked

---

## References

- [Vitest Coverage](https://vitest.dev/guide/coverage.html)
- [c8 Documentation](https://github.com/bcoe/c8)
- [Istanbul Ignore Hints](https://github.com/istanbuljs/nyc#ignoring-methods)
