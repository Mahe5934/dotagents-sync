---
name: modularity-enforcement
description: Meta-skill for enforcing modular architecture patterns. Covers module boundary validation, dependency analysis, and circular dependency detection. Use when reviewing codebase structure or establishing modular architecture rules.
license: Apache-2.0
compatibility: Designed for Claude Code. Works with any TypeScript/JavaScript codebase.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [architecture, modularity, boundaries, dependencies, meta-skill]
allowed-tools: Bash(npm:*) Read Write
---

# Modularity Enforcement

## When to use this skill

Use when auditing or enforcing modular architecture in codebases.

**Primary Use Cases:**
- Validating module boundaries
- Detecting circular dependencies
- Reviewing import patterns
- Establishing architecture rules
- Enforcing separation of concerns

**Trigger Keywords:**
Modular architecture, circular dependencies, module boundaries, dependency analysis, architecture review

**Related Skills:**
- `design-consistency-check` - Design pattern validation
- `completeness-check` - Implementation completeness

## Prerequisites

### Recommended Tools

```bash
npm install -D dependency-cruiser madge
```

## Instructions

### Step 1: Define Module Boundaries

```typescript
// architecture.rules.ts
export const modules = {
  'core': {
    allowedDependencies: [],
    path: 'src/core/**',
  },
  'domain': {
    allowedDependencies: ['core'],
    path: 'src/domain/**',
  },
  'infrastructure': {
    allowedDependencies: ['core', 'domain'],
    path: 'src/infrastructure/**',
  },
  'presentation': {
    allowedDependencies: ['core', 'domain'],
    path: 'src/presentation/**',
  },
};
```

### Step 2: Configure Dependency Cruiser

```javascript
// .dependency-cruiser.js
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-orphans',
      severity: 'warn',
      from: { orphan: true },
      to: {},
    },
    {
      name: 'core-isolation',
      severity: 'error',
      from: { path: '^src/core' },
      to: { path: '^src/(domain|infrastructure|presentation)' },
    },
    {
      name: 'domain-no-infra',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { path: '^src/infrastructure' },
    },
  ],
};
```

### Step 3: Run Analysis

```bash
# Check for violations
npx depcruise src --config .dependency-cruiser.js

# Check circular dependencies
npx madge --circular src

# Generate dependency graph
npx depcruise src --output-type dot | dot -T svg > deps.svg
```

### Step 4: Modularity Checklist

```markdown
## Module Boundary Audit

### Core Module
- [ ] No external dependencies (except utilities)
- [ ] Defines shared types and interfaces
- [ ] No business logic

### Domain Module  
- [ ] Contains business logic only
- [ ] No infrastructure dependencies
- [ ] Uses core types

### Infrastructure Module
- [ ] Implements domain interfaces
- [ ] Database, API, external services
- [ ] No presentation dependencies

### Presentation Module
- [ ] UI components only
- [ ] Depends on domain, not infrastructure
- [ ] No direct database access
```

## Examples

### Example 1: Directory Structure

```
src/
├── core/                 # Shared types, utilities
│   ├── types/
│   └── utils/
├── domain/               # Business logic
│   ├── entities/
│   ├── services/
│   └── repositories/     # Interfaces only
├── infrastructure/       # External integrations
│   ├── database/
│   ├── api/
│   └── repositories/     # Implementations
└── presentation/         # UI layer
    ├── components/
    ├── hooks/
    └── pages/
```

### Example 2: ESLint Import Rules

```javascript
// .eslintrc.js
module.exports = {
  rules: {
    'import/no-restricted-paths': ['error', {
      zones: [
        { target: './src/core', from: './src/domain' },
        { target: './src/core', from: './src/infrastructure' },
        { target: './src/domain', from: './src/infrastructure' },
      ],
    }],
  },
};
```

## Edge Cases

### Case 1: Shared Utilities
**Handling**: Place in `core/` module, no domain dependencies.

### Case 2: Cross-Module Types
**Handling**: Define in `core/types`, import elsewhere.

## Troubleshooting

### Issue: Circular dependency detected
**Solution**: Extract shared code to lower-level module.

### Issue: Import path violation
**Solution**: Refactor to use dependency injection.

## Best Practices

1. **Define clear boundaries** - Document module responsibilities
2. **Use interfaces** - Depend on abstractions
3. **Automate checks** - Run in CI pipeline
4. **Review regularly** - Architecture drift happens

## Success Criteria

- [ ] No circular dependencies
- [ ] All imports follow boundary rules
- [ ] Each module has single responsibility
- [ ] Dependency graph is acyclic

## References

- [Dependency Cruiser](https://github.com/sverweij/dependency-cruiser)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
