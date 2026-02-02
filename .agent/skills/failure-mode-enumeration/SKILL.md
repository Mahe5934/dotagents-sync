---
name: failure-mode-enumeration
description: Enumerate potential failure modes in system design. Covers failure identification, impact analysis, and mitigation strategies. Use when designing resilient systems.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: operations
  tags: [operations, failure, resilience, reliability]
---

# Failure Mode Enumeration

## When to use this skill

Use when identifying potential failure modes in system design.

## Common Failure Modes

| Component | Failure Mode | Impact | Mitigation |
|-----------|--------------|--------|------------|
| Database | Connection timeout | Service down | Connection pooling, retries |
| API | Rate limit exceeded | Degraded service | Backoff, caching |
| Auth | Token expired | User logged out | Refresh tokens |
| Network | DNS failure | Total outage | Fallback DNS |
| Storage | Disk full | Write failures | Monitoring, alerts |

## Analysis Framework

### Step 1: Identify Components
- Databases
- External APIs
- Cache layers
- Message queues
- Auth services

### Step 2: For Each Component
```markdown
- What happens if it's unavailable?
- What happens if it's slow?
- What happens if it returns errors?
- What happens if data is corrupted?
```

### Step 3: Mitigation Strategies
- Retries with exponential backoff
- Circuit breakers
- Fallback responses
- Graceful degradation

## Success Criteria

- [ ] All components analyzed
- [ ] Failure modes documented
- [ ] Mitigations identified
- [ ] Monitoring in place
