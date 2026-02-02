---
name: graceful-degradation-planning
description: Plan graceful degradation strategies for system resilience. Covers fallback behaviors, feature flags, and user experience during failures. Use when designing fault-tolerant systems.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: operations
  tags: [operations, degradation, resilience, fault-tolerance]
---

# Graceful Degradation Planning

## When to use this skill

Use when planning how systems should behave during partial failures.

## Degradation Strategies

| Service Down | Degradation |
|--------------|-------------|
| Search | Show cached results, disable search |
| Recommendations | Show popular items |
| Analytics | Queue events, drop if full |
| Payment | Show maintenance, retry later |

## Implementation Patterns

### Circuit Breaker
```typescript
const breaker = new CircuitBreaker(externalAPI, {
  timeout: 3000,
  errorThreshold: 50,
  resetTimeout: 30000
});

// Fallback when open
breaker.fallback(() => cachedResponse);
```

### Feature Flags
```typescript
if (featureFlags.isEnabled('advanced-search')) {
  return searchWithAI(query);
} else {
  return basicSearch(query);
}
```

### Cached Fallback
```typescript
async function getData() {
  try {
    return await api.fetch();
  } catch {
    return cache.get('last-known-good');
  }
}
```

## User Communication

- Show appropriate loading states
- Explain reduced functionality
- Provide retry options
- Set expectations on timing

## Success Criteria

- [ ] Fallbacks defined for critical services
- [ ] Circuit breakers configured
- [ ] User experience during failures planned
- [ ] Monitoring detects degradation
