---
name: alert-signal-design
description: Design effective alert signals for monitoring systems. Covers alert thresholds, severity levels, and noise reduction. Use when configuring alerts.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: operations
  tags: [operations, alerting, monitoring, observability]
---

# Alert Signal Design

## When to use this skill

Use when designing effective alerting for production systems.

## Alert Severity Levels

| Level | Response Time | Example |
|-------|---------------|---------|
| Critical | Immediate | Service down, data loss |
| High | < 1 hour | High error rate, slow response |
| Medium | < 4 hours | Elevated latency, disk filling |
| Low | Next business day | Warning thresholds |

## Effective Alerts

### Good Alert Properties
- Actionable (can do something)
- Urgent (needs attention now)
- Clear (what's wrong, what to do)
- Not noisy (no alert fatigue)

### Alert Examples
```yaml
# Good - actionable, clear threshold
alert: HighErrorRate
expr: rate(http_errors[5m]) > 0.05
for: 5m
labels:
  severity: high
annotations:
  summary: "Error rate above 5%"
  runbook: "link-to-runbook"

# Bad - too sensitive
alert: AnyError
expr: http_errors > 0  # Every error alerts!
```

## Threshold Guidelines

| Metric | Warning | Critical |
|--------|---------|----------|
| Error rate | > 1% | > 5% |
| Latency p99 | > 500ms | > 2s |
| CPU usage | > 70% | > 90% |
| Memory | > 80% | > 95% |
| Disk | > 70% | > 90% |

## Success Criteria

- [ ] Alerts are actionable
- [ ] Severity levels defined
- [ ] Runbooks linked
- [ ] Alert fatigue minimized
