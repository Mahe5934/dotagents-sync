---
name: completeness-check
description: Meta-skill for verifying implementation completeness against requirements. Covers feature coverage, edge case handling, error paths, and documentation completeness. Use when validating that an implementation fulfills all specified requirements.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic verification patterns.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [completeness, meta-skill, verification, requirements, quality]
allowed-tools: Read Write
---

# Completeness Check

## When to use this skill

Use this skill when verifying that an implementation is complete against its requirements.

**Primary Use Cases:**
- Pre-merge code review
- Feature completion validation
- Release readiness assessment
- Documentation completeness check

**Trigger Keywords**: 
completeness check, feature complete, implementation verify, requirements fulfilled, coverage check

---

## Completeness Dimensions

### 1. Functional Completeness

```markdown
## Feature Coverage Matrix

| Requirement ID | Feature | Implemented | Tested | Documented |
|----------------|---------|-------------|--------|------------|
| REQ-001 | User registration | ✅ | ✅ | ✅ |
| REQ-002 | User login | ✅ | ✅ | ✅ |
| REQ-003 | Password reset | ✅ | ❌ | ❌ |
| REQ-004 | OAuth login | ❌ | ❌ | ❌ |

### Gaps Identified
- REQ-003: Missing integration tests
- REQ-004: Not implemented (blocked on OAuth credentials)
```

### 2. Edge Case Coverage

```markdown
## Edge Case Audit

### Input Validation
- [ ] Empty strings handled
- [ ] Null/undefined inputs handled
- [ ] Maximum length inputs handled
- [ ] Special characters handled
- [ ] Unicode inputs handled

### Error Paths
- [ ] Network failures handled
- [ ] Database connection errors handled
- [ ] Invalid authentication handled
- [ ] Rate limiting handled
- [ ] Timeout handling implemented

### Boundary Conditions
- [ ] Empty collections handled
- [ ] Single item collections handled
- [ ] Maximum pagination handled
- [ ] Zero values handled
- [ ] Negative values rejected
```

### 3. Error Handling Completeness

```markdown
## Error Handling Matrix

| Error Type | Caught | Logged | User Message | Recovery |
|------------|--------|--------|--------------|----------|
| ValidationError | ✅ | ✅ | ✅ | N/A |
| DatabaseError | ✅ | ✅ | ✅ | Retry |
| NetworkError | ✅ | ✅ | ✅ | Retry |
| AuthError | ✅ | ✅ | ✅ | Redirect |
| UnknownError | ❌ | ❌ | ❌ | ❌ |

### Gaps
- Unhandled promise rejections not caught globally
- Missing fallback for unknown error types
```

### 4. Documentation Completeness

```markdown
## Documentation Audit

### Code Documentation
- [ ] All public functions have JSDoc
- [ ] Complex logic has inline comments
- [ ] Type definitions are complete
- [ ] README is up to date

### API Documentation
- [ ] All endpoints documented
- [ ] Request/response schemas defined
- [ ] Error responses documented
- [ ] Authentication requirements clear

### User Documentation
- [ ] Getting started guide exists
- [ ] Configuration options documented
- [ ] Troubleshooting guide exists
- [ ] Changelog maintained
```

---

## Completeness Checklist Process

### Step 1: Requirements Mapping

```markdown
## Requirement Traceability

For each requirement, verify:
1. Implementation exists in codebase
2. Tests cover the implementation
3. Documentation describes the feature
4. Error cases are handled
```

### Step 2: Code Path Analysis

```typescript
// Ensure all code paths are covered
function analyzeCodePaths(ast) {
  const paths = {
    happy: [],
    error: [],
    edge: []
  };
  
  // Walk AST to identify all branches
  // Check that each branch has corresponding tests
  
  return paths;
}
```

### Step 3: Generate Completeness Report

```markdown
## Completeness Report

### Summary
- Feature Coverage: 95%
- Test Coverage: 87%
- Documentation Coverage: 80%
- Error Handling Coverage: 75%

### Critical Gaps
1. Missing OAuth implementation (REQ-004)
2. No global error boundary
3. API rate limiting not documented

### Recommendations
1. Prioritize OAuth for v1.0 release
2. Add ErrorBoundary component
3. Update API documentation with rate limits
```

---

## Success Criteria

- [ ] All requirements have corresponding implementations
- [ ] All implementations have corresponding tests
- [ ] All features are documented
- [ ] Edge cases are identified and handled
- [ ] Error paths are complete and tested

---

## References

- [edge-case-enumeration](../edge-case-enumeration/SKILL.md)
- [production-readiness-gate](../production-readiness-gate/SKILL.md)
