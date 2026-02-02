---
name: observability-coverage-audit
description: Meta-skill for auditing observability coverage in application architecture. Covers metrics, logging, tracing, and alerting completeness. Use when reviewing observability implementation or preparing for production readiness.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, observability, audit, monitoring, completeness]
allowed-tools: Read Write
---

# Observability Coverage Audit

## When to use this skill

Use this skill when auditing observability completeness in an application.

**Primary Use Cases:**
- Pre-production observability review
- Identifying monitoring gaps
- Validating alerting coverage
- Ensuring logging and tracing standards

**Trigger Keywords:**
Observability audit, monitoring coverage, SRE review, production readiness

---

## Instructions

### Step 1: Audit Checklist

Run through this comprehensive checklist:

#### Metrics Coverage
- [ ] RED metrics (Rate, Errors, Duration) for all endpoints
- [ ] Business metrics tracked
- [ ] Resource utilization monitored
- [ ] Custom application metrics defined
- [ ] /metrics endpoint exposed and secured

#### Logging Standards
- [ ] Structured JSON logging implemented
- [ ] Request ID correlation enabled
- [ ] Log levels properly configured
- [ ] Sensitive data redaction in place
- [ ] Log aggregation configured

#### Distributed Tracing
- [ ] Trace propagation across services
- [ ] Critical paths instrumented
- [ ] Database queries traced
- [ ] External API calls traced
- [ ] Trace-log correlation working

#### Alerting
- [ ] SLO-based alerts defined
- [ ] Alert severity levels assigned
- [ ] Runbooks created for each alert
- [ ] On-call rotation configured
- [ ] Alert fatigue analysis done

#### Dashboards
- [ ] Service health dashboard exists
- [ ] SLO dashboard available
- [ ] Infrastructure dashboard exists
- [ ] Business metrics dashboard

### Step 2: Gap Analysis Query

```promql
# Check if RED metrics exist
sum(rate(http_requests_total[5m])) > 0
sum(rate(http_request_duration_seconds_count[5m])) > 0

# Verify all services have metrics
count(up{job=~".*-api"}) == count(group by (job) (http_requests_total))
```

### Step 3: Documentation Review

Verify these documents exist:
- [ ] Observability architecture diagram
- [ ] Runbook index with all alerts
- [ ] On-call rotation schedule
- [ ] Escalation procedures
- [ ] SLO definitions document

---

## Best Practices

1. **Cover All Three Pillars**: Metrics, Logs, Traces
2. **Link to Business Outcomes**: Connect technical metrics to business impact
3. **Automate Audits**: Use scripts to verify coverage periodically

---

## Success Criteria

- [ ] All checklist items addressed
- [ ] Zero critical monitoring gaps
- [ ] Runbooks exist for all alerts
- [ ] Dashboards accessible to team

---

## References

- [Google SRE - Monitoring](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Observability Engineering](https://www.oreilly.com/library/view/observability-engineering/9781492076438/)
