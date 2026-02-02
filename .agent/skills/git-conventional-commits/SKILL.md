---
name: git-conventional-commits
description: Enforce standardized commit messages using Conventional Commits specification. Covers commit message format, types, scopes, breaking changes, and automation tools like commitlint and husky. Use when establishing commit message standards or automating changelog generation.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Git, Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: git
  category: meta
  runtime: multi
  platform: multi
  tags: [git, commits, conventional-commits, commitlint, husky, changelog, semantic-versioning]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Git Conventional Commits

## When to use this skill

**Primary Use Case**: Implementing standardized commit message conventions for consistent version history, automated changelog generation, and semantic versioning.

**Trigger Keywords**: commit message, conventional commits, commitlint, husky, git hooks, changelog, semantic release, commit format, breaking change

**Applicable Situations**:
- Setting up a new project with commit standards
- Automating changelog generation
- Implementing semantic versioning
- Enforcing commit message quality in CI
- Onboarding team to commit conventions

**Related Skills**: github-actions-workflows, pr-reviewer-checklist, jsdoc-standard-docs

**When NOT to use**: For personal projects where commit history doesn't matter. For repositories with existing non-conventional history (consider hybrid approach).

## Prerequisites

### Required Tools
- Git (2.30.0 or higher)
- Node.js (18.0.0 or higher)

### Required Packages
```bash
npm install -D @commitlint/cli @commitlint/config-conventional
npm install -D husky
npm install -D commitizen cz-conventional-changelog
```

### Prior Knowledge
- Basic Git workflow
- Understanding of semantic versioning

## Instructions

### Step 1: Understand Conventional Commit Format

The format follows: `<type>[optional scope]: <description>`

```bash
# Basic format
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]

# Examples
feat: add user registration
feat(auth): implement OAuth2 login flow
fix: resolve memory leak in event handler
fix(api): handle null response from payment service

docs: update API documentation
style: format code with prettier
refactor: extract validation logic to hook
test: add unit tests for user service
chore: update dependencies

# With body and footer
feat(cart): add quantity selector

Allow users to set quantity directly instead of clicking +/- buttons.
Improves checkout speed significantly.

Closes #123
BREAKING CHANGE: quantity must now be a number, not string
```

**Common Types:**
- `feat`: New feature (MINOR version bump)
- `fix`: Bug fix (PATCH version bump)
- `docs`: Documentation only
- `style`: Formatting, no code change
- `refactor`: Code change, no feature/fix
- `test`: Adding/fixing tests
- `chore`: Build, dependencies, tooling
- `perf`: Performance improvement
- `ci`: CI configuration changes
- `build`: Build system changes

### Step 2: Configure Commitlint

Set up automated commit message validation.

```javascript
// commitlint.config.js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Type must be one of these
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'test',
        'chore',
        'perf',
        'ci',
        'build',
        'revert'
      ]
    ],
    // Type is required
    'type-empty': [2, 'never'],
    // Subject is required
    'subject-empty': [2, 'never'],
    // Subject max length
    'subject-max-length': [2, 'always', 72],
    // Subject case (lowercase)
    'subject-case': [2, 'always', 'lower-case'],
    // No period at end of subject
    'subject-full-stop': [2, 'never', '.'],
    // Header max length (type + scope + subject)
    'header-max-length': [2, 'always', 100],
    // Body max line length
    'body-max-line-length': [2, 'always', 100],
    // Scope case
    'scope-case': [2, 'always', 'lower-case']
  },
  // Custom scopes for your project
  prompt: {
    scopes: ['auth', 'api', 'ui', 'db', 'config', 'deps']
  }
};
```

### Step 3: Set Up Git Hooks with Husky

Enforce commit messages on every commit.

```bash
# Initialize Husky
npx husky init

# Create commit-msg hook
echo 'npx --no -- commitlint --edit $1' > .husky/commit-msg
chmod +x .husky/commit-msg

# Optional: Add prepare-commit-msg for templates
cat > .husky/prepare-commit-msg << 'EOF'
#!/bin/sh
# Add ticket number from branch name
BRANCH_NAME=$(git symbolic-ref --short HEAD)
TICKET=$(echo "$BRANCH_NAME" | grep -oE '[A-Z]+-[0-9]+' || true)

if [ -n "$TICKET" ] && ! grep -q "$TICKET" "$1"; then
  echo "\n\nRefs: $TICKET" >> "$1"
fi
EOF
chmod +x .husky/prepare-commit-msg
```

### Step 4: Configure Commitizen for Interactive Commits

Guide developers through creating proper commits.

```json
// package.json
{
  "scripts": {
    "commit": "cz"
  },
  "config": {
    "commitizen": {
      "path": "cz-conventional-changelog"
    }
  }
}
```

```bash
# Now developers can run:
npm run commit
# or
npx cz

# This prompts:
# ? Select the type of change: (Use arrow keys)
# > feat:     A new feature
#   fix:      A bug fix
#   docs:     Documentation only changes
#   ...
# ? What is the scope of this change? (api)
# ? Write a short description: implement rate limiting
# ? Provide a longer description: (press enter to skip)
# ? Are there any breaking changes? No
# ? Does this change affect any open issues? Yes
# ? Add issue references: closes #45
```

## Examples

### Example 1: Complete Project Setup

**Scenario**: Setting up conventional commits for a new project.

```bash
#!/bin/bash
# setup-conventional-commits.sh

# Install dependencies
npm install -D @commitlint/cli @commitlint/config-conventional
npm install -D husky
npm install -D commitizen cz-conventional-changelog

# Create commitlint config
cat > commitlint.config.js << 'EOF'
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'test', 'chore', 'perf', 'ci', 'build', 'revert']
    ],
    'scope-enum': [
      1, // Warning only
      'always',
      ['auth', 'api', 'ui', 'db', 'core', 'deps', 'config']
    ],
    'subject-case': [2, 'always', 'lower-case'],
    'header-max-length': [2, 'always', 100]
  }
};
EOF

# Initialize Husky
npx husky init

# Add commit-msg hook
echo 'npx --no -- commitlint --edit $1' > .husky/commit-msg
chmod +x .husky/commit-msg

# Update package.json scripts
npm pkg set scripts.commit="cz"
npm pkg set scripts.prepare="husky"
npm pkg set config.commitizen.path="cz-conventional-changelog"

# Add to .gitignore
echo "" >> .gitignore
echo "# Husky" >> .gitignore

echo "Setup complete! Use 'npm run commit' for guided commits."
```

**Expected Output:**
```
+ @commitlint/cli@18.4.3
+ @commitlint/config-conventional@18.4.3
+ husky@8.0.3
+ commitizen@4.3.0
+ cz-conventional-changelog@3.3.0
Setup complete! Use 'npm run commit' for guided commits.
```

### Example 2: GitHub Actions Validation

**Scenario**: Validating commit messages in CI.

```yaml
# .github/workflows/commitlint.yml
name: Lint Commits

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  commitlint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Validate current commit (on push)
        if: github.event_name == 'push'
        run: npx commitlint --last --verbose

      - name: Validate PR commits
        if: github.event_name == 'pull_request'
        run: |
          npx commitlint \
            --from ${{ github.event.pull_request.base.sha }} \
            --to ${{ github.event.pull_request.head.sha }} \
            --verbose
```

**Production Considerations**:
- fetch-depth: 0 ensures full history for validation
- Separate handling for push vs PR events
- Verbose output helps debugging failed commits

## Edge Cases

### Case 1: Squash Merge Commit Messages

**Scenario**: PR squash merges need proper format.

**Handling Strategy**:
```yaml
# .github/workflows/pr-title.yml
name: Validate PR Title

on:
  pull_request:
    types: [opened, edited, synchronize]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: amannn/action-semantic-pull-request@v5
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          types: |
            feat
            fix
            docs
            style
            refactor
            test
            chore
            perf
            ci
            build
          requireScope: false
          subjectPattern: ^[a-z].+$
          subjectPatternError: |
            Subject must start with lowercase letter.
            Example: "feat: add user login"
```

### Case 2: Multi-Line Commit Bodies

**Scenario**: Commits need detailed explanations.

**Resolution**:
```bash
# Use -m multiple times for body
git commit -m "feat(api): implement rate limiting" \
  -m "" \
  -m "Add sliding window rate limiter with the following features:" \
  -m "- 100 requests per minute per user" \
  -m "- Custom limits per endpoint" \
  -m "- Redis backend for distributed limiting" \
  -m "" \
  -m "BREAKING CHANGE: API responses now include X-RateLimit headers"

# Or use editor
git commit
# Opens editor with template
```

## Troubleshooting

### Issue 1: Husky Hooks Not Running

**Symptom**: Commits succeed without validation.

**Solution**:
```bash
# Reinstall Husky
rm -rf .husky
npx husky init
echo 'npx --no -- commitlint --edit $1' > .husky/commit-msg
chmod +x .husky/commit-msg

# Ensure prepare script exists
npm pkg set scripts.prepare="husky"
npm run prepare
```

### Issue 2: Commitlint Fails on Valid Message

**Symptom**:
```
subject must not be empty [subject-empty]
```

**Solution**: Check for invisible characters or encoding issues.
```bash
# Debug the commit message
git log -1 --format="%B" | xxd

# Re-commit with clean message
git commit --amend -m "feat: your message here"
```

## Best Practices

### 1. Link to Issues Consistently

**Why**: Traceability between commits and tasks.

**How**:
```bash
# In commit footer
feat(auth): implement password reset

Add forgot password flow with email verification.

Closes #123
Refs: PROJ-456
```

### 2. Scope by Feature, Not File

**Why**: Scopes should be meaningful to humans.

**How**:
```bash
# GOOD: Feature-based scopes
feat(auth): add OAuth login
fix(cart): handle empty state
refactor(payment): extract stripe logic

# AVOID: File-based scopes
fix(UserController.ts): fix bug
```

### 3. Present Tense, Imperative Mood

**Why**: Matches Git's generated messages.

**How**:
```bash
# GOOD
feat: add user search
fix: prevent duplicate submissions
refactor: extract validation rules

# AVOID
feat: added user search
fix: prevented duplicate submissions
refactor: extracted validation rules
```

## Success Criteria

**Functional Requirements:**
- [ ] All commits follow conventional format
- [ ] Pre-commit hook validates messages
- [ ] CI validates PR commits

**Non-Functional Requirements:**
- [ ] Team understands commit types
- [ ] Scopes are documented
- [ ] Breaking changes are marked

**Code Quality:**
- [ ] commitlint.config.js customized for project
- [ ] Husky hooks in version control
- [ ] README documents commit conventions

## References

### Official Documentation
- [Conventional Commits Specification](https://www.conventionalcommits.org/)
- [Commitlint Configuration](https://commitlint.js.org/)
- [Husky Documentation](https://typicode.github.io/husky/)

### Related Skills
- [github-actions-workflows](../github-actions-workflows/SKILL.md)
- [pr-reviewer-checklist](../pr-reviewer-checklist/SKILL.md)
