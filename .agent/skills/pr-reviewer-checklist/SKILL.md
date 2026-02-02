---
name: pr-reviewer-checklist
description: Automate the first pass of code reviews with standardized PR checklists. Covers security checks, code quality, testing requirements, and automated review workflows. Use when establishing review standards or automating review processes.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Git, GitHub/GitLab.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: github
  category: meta
  runtime: multi
  platform: github
  tags: [code-review, pull-request, checklist, automation, quality, github-actions]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# PR Reviewer Checklist

## When to use this skill

**Primary Use Case**: Establishing standardized pull request review checklists and automating the first pass of code reviews to ensure consistency and quality.

**Trigger Keywords**: code review, pull request, PR checklist, review automation, CODEOWNERS, review guidelines, merge requirements

**Applicable Situations**:
- Setting up review processes for new projects
- Standardizing reviews across a team
- Automating repetitive review checks
- Onboarding new reviewers
- Reducing review bottlenecks

**Related Skills**: git-conventional-commits, github-actions-workflows, production-readiness-gate

**When NOT to use**: For very small teams (1-2 developers) where informal review works. For experimental branches that won't be merged.

## Prerequisites

### Required Tools
- Git (2.30.0 or higher)
- GitHub or GitLab repository

### Optional Packages
```bash
# For automated checks
npm install -D danger
npm install -D @danger/pr-reviewer
```

### Prior Knowledge
- Git branching workflow
- GitHub/GitLab PR interface
- Basic CI/CD concepts

## Instructions

### Step 1: Create PR Template with Checklist

Add a standardized template for all pull requests.

```markdown
<!-- .github/PULL_REQUEST_TEMPLATE.md -->

## Description

<!-- Brief description of changes -->

## Type of Change

- [ ] Bug fix (non-breaking change fixing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] Breaking change (fix or feature causing existing functionality to change)
- [ ] Documentation update
- [ ] Refactoring (no functional changes)
- [ ] Performance improvement
- [ ] Test addition or correction

## Author Checklist

### Code Quality
- [ ] My code follows the project's style guidelines
- [ ] I have performed a self-review of my code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] My changes generate no new warnings or errors
- [ ] I have removed all console.logs and debugging code

### Testing
- [ ] I have added tests that prove my fix/feature works
- [ ] New and existing unit tests pass locally
- [ ] I have tested edge cases and error scenarios
- [ ] I have tested the changes in a browser (if applicable)

### Documentation
- [ ] I have updated relevant documentation
- [ ] I have updated the changelog (if applicable)
- [ ] I have added JSDoc comments to new functions/types

### Security
- [ ] I have checked for potential security vulnerabilities
- [ ] No sensitive data is logged or exposed
- [ ] Input validation is implemented where needed
- [ ] Authentication/authorization is properly handled

### Performance
- [ ] I have considered the performance impact of my changes
- [ ] No N+1 queries or unnecessary database calls
- [ ] Large data sets are paginated or virtualized

## Related Issues

<!-- Link related issues using: Closes #123 or Refs #456 -->

## Screenshots (if applicable)

<!-- Add screenshots for UI changes -->

## Additional Notes

<!-- Any additional context for reviewers -->
```

### Step 2: Configure CODEOWNERS

Automatically assign reviewers based on file paths.

```bash
# .github/CODEOWNERS

# Default owners for everything
* @team-lead @senior-dev

# Frontend
/src/components/ @frontend-team
/src/hooks/ @frontend-team
/src/styles/ @frontend-team @design-team
*.tsx @frontend-team
*.css @frontend-team @design-team

# Backend
/src/api/ @backend-team
/src/services/ @backend-team
/src/db/ @backend-team @dba-team
*.sql @dba-team

# Infrastructure
/.github/ @devops-team
/docker/ @devops-team
/terraform/ @devops-team @security-team
*.yml @devops-team
Dockerfile @devops-team

# Security-sensitive files
/src/auth/ @security-team
/src/crypto/ @security-team
.env* @security-team @team-lead

# Documentation
/docs/ @docs-team
*.md @docs-team
README.md @team-lead @docs-team

# Critical configs
package.json @team-lead
tsconfig.json @team-lead @frontend-team
```

### Step 3: Set Up Automated Checks

Use GitHub Actions for automated review tasks.

```yaml
# .github/workflows/pr-checks.yml
name: PR Automated Checks

on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]

jobs:
  lint-and-format:
    name: Lint & Format Check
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
      
      - name: Run ESLint
        run: npm run lint
      
      - name: Check formatting
        run: npm run format:check

  type-check:
    name: TypeScript Check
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
      
      - name: Type check
        run: npm run type-check

  test:
    name: Unit Tests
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
      
      - name: Run tests with coverage
        run: npm run test:coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  size-check:
    name: Bundle Size Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: preactjs/compressed-size-action@v2
        with:
          repo-token: ${{ secrets.GITHUB_TOKEN }}
          pattern: "./dist/**/*.{js,css}"

  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Run Snyk
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high
```

### Step 4: Create Reviewer Guidelines

Document what reviewers should look for.

```markdown
<!-- docs/REVIEWING.md -->

# Code Review Guidelines

## Review Process

1. **Automated Checks**: Wait for CI to pass before reviewing
2. **First Pass**: Quick scan for obvious issues
3. **Deep Review**: Thorough examination
4. **Feedback**: Provide constructive feedback
5. **Approval**: Approve or request changes

## What to Look For

### Architecture & Design
- [ ] Does the solution fit the existing architecture?
- [ ] Is there unnecessary complexity?
- [ ] Are there better patterns to use?
- [ ] Is the code modular and reusable?

### Code Quality
- [ ] Is the code readable and self-documenting?
- [ ] Are variable/function names descriptive?
- [ ] Is there code duplication that could be extracted?
- [ ] Are there magic numbers/strings that should be constants?

### Logic & Correctness
- [ ] Does the code handle edge cases?
- [ ] Are there off-by-one errors?
- [ ] Is null/undefined handled properly?
- [ ] Are async operations handled correctly?

### Testing
- [ ] Are there sufficient tests?
- [ ] Do tests cover edge cases?
- [ ] Are tests actually testing the right things?
- [ ] Could tests be more maintainable?

### Security
- [ ] Is user input validated and sanitized?
- [ ] Are there SQL injection vulnerabilities?
- [ ] Is authentication/authorization checked?
- [ ] Are secrets properly handled?

### Performance
- [ ] Are there obvious performance issues?
- [ ] Are database queries efficient?
- [ ] Is there unnecessary re-rendering (React)?
- [ ] Are large lists virtualized?

## Providing Feedback

### Good Examples

```
Consider using `useMemo` here since the filtering operation 
is O(n) and runs on every render. This could cause performance
issues with larger datasets.
```

```
This logic could be extracted to a custom hook since it's also
used in UserProfile. Would you like me to create an issue for that?
```

### Avoid

- "This is wrong" (explain why)
- "Why did you do it this way?" (assume good intent)
- Nitpicking style when linters exist
- Being dismissive or condescending

## Approval Criteria

A PR is ready to merge when:
- [ ] All CI checks pass
- [ ] At least one CODEOWNER has approved
- [ ] All requested changes have been addressed
- [ ] No blocking comments remain
- [ ] Branch is up to date with target branch
```

## Examples

### Example 1: Danger.js for Advanced Automation

**Scenario**: Automate common review feedback.

```javascript
// dangerfile.js
import { danger, warn, fail, message } from 'danger';

// Check for PR description
if (danger.github.pr.body.length < 50) {
  warn('Please add a more detailed PR description.');
}

// Check for large PRs
const bigPRThreshold = 500;
if (danger.github.pr.additions + danger.github.pr.deletions > bigPRThreshold) {
  warn(`This PR is quite large (${danger.github.pr.additions + danger.github.pr.deletions} lines). Consider breaking it up.`);
}

// Check for console.logs
const modifiedFiles = danger.git.modified_files.filter(f => f.endsWith('.ts') || f.endsWith('.tsx'));
for (const file of modifiedFiles) {
  const content = danger.utils.readFileSync(file);
  if (content.includes('console.log')) {
    warn(`console.log detected in ${file}. Please remove before merging.`);
  }
}

// Check for test files
const srcChanges = danger.git.modified_files.filter(f => f.startsWith('src/') && !f.includes('.test.'));
const testChanges = danger.git.modified_files.filter(f => f.includes('.test.'));

if (srcChanges.length > 0 && testChanges.length === 0) {
  warn('No test files modified. Consider adding tests for your changes.');
}

// Check for dependency changes
const packageChanged = danger.git.modified_files.includes('package.json');
const lockChanged = danger.git.modified_files.includes('package-lock.json');

if (packageChanged && !lockChanged) {
  fail('package.json changed but package-lock.json was not updated.');
}

// Check for TODO comments in new code
const newTodos = [];
for (const file of modifiedFiles) {
  const changes = danger.git.diffForFile(file);
  if (changes && changes.added.includes('TODO')) {
    newTodos.push(file);
  }
}

if (newTodos.length > 0) {
  message(`New TODOs found in: ${newTodos.join(', ')}. Please create issues for them.`);
}

// Celebrate first-time contributors
if (danger.github.pr.author_association === 'FIRST_TIME_CONTRIBUTOR') {
  message('Welcome! Thank you for your first contribution!');
}
```

```yaml
# .github/workflows/danger.yml
name: Danger
on: [pull_request]

jobs:
  danger:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install Danger
        run: npm install -g danger
      
      - name: Run Danger
        run: danger ci
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Example 2: Branch Protection Rules

**Scenario**: Enforcing review requirements via GitHub settings.

```json
// This is configured via GitHub UI or API
// Settings > Branches > Branch protection rules

{
  "branch": "main",
  "required_status_checks": {
    "strict": true,
    "contexts": [
      "lint-and-format",
      "type-check",
      "test",
      "security-scan"
    ]
  },
  "required_pull_request_reviews": {
    "required_approving_review_count": 2,
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": true,
    "require_last_push_approval": true
  },
  "required_conversation_resolution": true,
  "required_linear_history": true,
  "required_signatures": false,
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
```

## Best Practices

### 1. Keep PRs Small and Focused

**Why**: Smaller PRs get better reviews.

**How**:
- One feature or fix per PR
- Aim for < 400 lines changed
- Split large changes into stacked PRs

### 2. Self-Review Before Requesting

**Why**: Catches obvious issues early.

**How**:
```bash
# Review your own changes first
git diff main...HEAD

# Check for debug code
git diff main...HEAD | grep -E "console\.(log|debug)|debugger"

# Verify tests pass
npm test
```

### 3. Use Draft PRs for Early Feedback

**Why**: Get input before fully implementing.

**How**:
- Open as draft for architecture review
- Convert to ready when implementation complete
- Mark specific areas needing attention

## Success Criteria

- [ ] PR template in place and used
- [ ] CODEOWNERS configured
- [ ] Automated checks running in CI
- [ ] Review guidelines documented
- [ ] Branch protection enabled

## References

### Official Documentation
- [GitHub PR Templates](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests)
- [CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)
- [Danger.js](https://danger.systems/js/)

### Related Skills
- [git-conventional-commits](../git-conventional-commits/SKILL.md)
- [github-actions-workflows](../github-actions-workflows/SKILL.md)
