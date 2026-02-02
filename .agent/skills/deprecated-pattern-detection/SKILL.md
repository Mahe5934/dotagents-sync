---
name: deprecated-pattern-detection
description: Meta-skill for detecting deprecated patterns and APIs. Covers legacy code identification and migration recommendations. Use when reviewing code for outdated patterns.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, deprecation, legacy, migration]
---

# Deprecated Pattern Detection

## When to use this skill

Use when reviewing code for deprecated patterns or APIs.

## Common Deprecated Patterns

### React

| Deprecated | Replacement |
|------------|-------------|
| `componentDidMount` | `useEffect` |
| `defaultProps` | Default parameters |
| `PropTypes` | TypeScript types |
| `forwardRef` (React 19) | `ref` prop directly |

### Next.js

| Deprecated | Replacement |
|------------|-------------|
| `getServerSideProps` | Server Components |
| `pages/` router | `app/` router |
| `next/router` | `next/navigation` |

### Node.js

| Deprecated | Replacement |
|------------|-------------|
| `require()` in ESM | `import` |
| `__dirname` in ESM | `import.meta.dirname` |
| Callback APIs | Promise APIs |

## Instructions

### Step 1: Scan for Deprecated APIs

```typescript
// Check for patterns:
// - Class components
// - getServerSideProps/getStaticProps
// - pages/ directory usage
// - CommonJS require()
```

### Step 2: Document Migrations

```markdown
## Migration Required
| File | Pattern | Migration |
|------|---------|-----------|
| UserPage.tsx | getServerSideProps | Server Component |
```

## Success Criteria

- [ ] No deprecated APIs used
- [ ] Migration path documented for legacy code
