---
name: anti-placeholder-detection
description: Meta-skill for detecting and eliminating placeholder code. Covers TODO detection, stub identification, and completeness validation. Use when ensuring code is production-ready.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, placeholders, todos, completeness]
---

# Anti-Placeholder Detection

## When to use this skill

Use when validating that generated code contains no placeholders or incomplete implementations.

## Instructions

### Step 1: Detect Placeholder Patterns

```typescript
// FORBIDDEN patterns:
// TODO: implement this
// FIXME: add error handling
throw new Error('Not implemented');
return null; // placeholder
console.log('implement me');
// ... (code omitted)
```

### Step 2: Identify Stub Functions

```typescript
// BAD - stub
async function processPayment(amount: number) {
  return { success: true }; // Always succeeds - stub!
}

// GOOD - real implementation
async function processPayment(amount: number) {
  const result = await stripe.charges.create({ amount });
  return { success: result.status === 'succeeded', id: result.id };
}
```

### Step 3: Check for Completeness

| Pattern | Issue | Action |
|---------|-------|--------|
| `// TODO` | Incomplete | Implement |
| `throw new Error('...')` | Not implemented | Add logic |
| Empty catch block | Error swallowed | Handle error |
| `any` type | Untyped | Add types |
| Mock data | Fake data | Use real source |

### Step 4: Validation Checklist

```markdown
- [ ] No TODO comments
- [ ] No FIXME comments
- [ ] No NotImplementedError throws
- [ ] No empty catch blocks
- [ ] No mock/fake data
- [ ] No console.log debugging
- [ ] No commented-out code
```

## Success Criteria

- [ ] All functions fully implemented
- [ ] No TODO/FIXME comments
- [ ] Real data sources used
- [ ] Error handling complete
