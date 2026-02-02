---
name: alert-design-on-call
description: Design effective alerting rules and on-call practices. Covers alert thresholds, severity levels, runbooks, and reducing alert fatigue. Use when setting up production alerting or improving incident response.
license: Apache-2.0
compatibility: Designed for Claude Code. Applies to Prometheus Alertmanager, Grafana, PagerDuty, etc.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: observability
  runtime: multi
  platform: multi
  tags: [alerting, on-call, incident-response, prometheus, alertmanager, sre]
allowed-tools: Read Write
---

# Alert Design and On-Call

## When to use this skill

Use this skill when designing alerting rules and on-call practices.

**Primary Use Cases:**
- Creating actionable production alerts
- Reducing alert fatigue and noise
- Designing on-call rotations
- Writing runbooks for alerts

**Trigger Keywords:**
Alerting, on-call, PagerDuty, Prometheus Alertmanager, incident response, runbooks

---

## Instructions

### Step 1: Define SLO-Based Alerts

```yaml
# prometheus/alerts/slo-alerts.yml
groups:
  - name: slo-alerts
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status_code=~"5.."}[5m])) 
          / sum(rate(http_requests_total[5m])) > 0.01
        for: 5m
        labels:
          severity: critical
          team: platform
        annotations:
          summary: "Error rate above 1% SLO"
          description: "Error rate is {{ $value | humanizePercentage }}"
          runbook: "https://runbooks.company.com/high-error-rate"
      
      - alert: HighLatency
        expr: |
          histogram_quantile(0.99, 
            sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
          ) > 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "P99 latency above 500ms SLO"
```

### Step 2: Alert Severity Guidelines

```yaml
# Severity Definitions
severity: critical
  - Customer-facing impact NOW
  - Data loss or corruption risk
  - Pages on-call immediately
  - Response time: 5 minutes

severity: warning  
  - Degraded performance
  - Approaching limits
  - Creates ticket, no page
  - Response time: 4 hours

severity: info
  - Informational only
  - Dashboard visibility
  - No notification
```

### Step 3: Alertmanager Routing

```yaml
# alertmanager.yml
route:
  receiver: default
  group_by: [alertname, cluster, service]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - match:
        severity: critical
      receiver: pagerduty-critical
      continue: true
    - match:
        severity: warning
      receiver: slack-warnings

receivers:
  - name: pagerduty-critical
    pagerduty_configs:
      - service_key: xxx
        severity: critical
  - name: slack-warnings
    slack_configs:
      - channel: '#alerts'
```

---

## Examples

### Example 1: Symptom-Based Alerts

```yaml
# BAD: Cause-based (noisy)
- alert: HighCPU
  expr: node_cpu_usage > 80

# GOOD: Symptom-based (actionable)
- alert: ServiceDegraded
  expr: |
    (rate(http_requests_total{status_code="200"}[5m]) 
    / rate(http_requests_total[5m])) < 0.99
  for: 5m
```

### Example 2: Multi-Window Alerts

```yaml
# Fast burn (immediate detection, high sensitivity)
- alert: ErrorBudgetFastBurn
  expr: |
    (
      sum(rate(http_requests_total{status_code=~"5.."}[1h]))
      / sum(rate(http_requests_total[1h]))
    ) > (14.4 * 0.001)  # 14.4x burn rate
  for: 2m
  labels:
    severity: critical

# Slow burn (sustained issues)
- alert: ErrorBudgetSlowBurn
  expr: |
    (
      sum(rate(http_requests_total{status_code=~"5.."}[6h]))
      / sum(rate(http_requests_total[6h]))
    ) > (3 * 0.001)  # 3x burn rate
  for: 30m
  labels:
    severity: warning
```

---

## Best Practices

1. **Alert on Symptoms, Not Causes**: Alert on user impact, not CPU usage
2. **Include Runbooks**: Every alert must link to resolution steps
3. **Set Appropriate For Durations**: Avoid flapping alerts
4. **Use Multi-Window Approach**: Catch both fast and slow burns

---

## Success Criteria

- [ ] Alerts have clear severity levels
- [ ] All alerts link to runbooks
- [ ] Alert noise reduced (< 10 per day)
- [ ] On-call rotation documented

---

## References

- [Google SRE Book - Alerting](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Prometheus Alerting Rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)
