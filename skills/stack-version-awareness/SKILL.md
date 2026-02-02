---
name: stack-version-awareness
description: Meta-skill for tracking and validating technology stack versions. Covers version compatibility, deprecation detection, and upgrade paths. Use when ensuring correct versions are used.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, versions, compatibility, upgrades]
---

# Stack Version Awareness

## When to use this skill

Use when validating technology versions for compatibility.

## Current Versions (2025)

| Technology | Current | LTS | End of Life |
|------------|---------|-----|-------------|
| Node.js | 22.x | 20.x | 18.x (Apr 2025) |
| React | 19.x | 18.x | - |
| Next.js | 15.x | 14.x | 13.x deprecated |
| TypeScript | 5.4+ | 5.x | 4.x deprecated |

## Instructions

### Step 1: Check Package Versions

```bash
npm outdated
npx npm-check-updates
```

### Step 2: Validate Compatibility

```markdown
## Compatibility Check
- [ ] Node.js matches engines field
- [ ] React version matches Next.js requirements
- [ ] TypeScript version supports features used
- [ ] Dependencies compatible with each other
```

### Step 3: Document Version Requirements

```json
{
  "engines": {
    "node": ">=20.0.0"
  }
}
```

## Version Compatibility Matrix

| Next.js | React | Node.js |
|---------|-------|---------|
| 15.x | 18.x, 19.x | 18.17+ |
| 14.x | 18.x | 18.17+ |

## Success Criteria

- [ ] All versions documented
- [ ] Compatibility verified
- [ ] No deprecated versions used
