---
name: chaos-scenario-simulation
description: Simulate chaos scenarios to test system resilience. Covers failure injection, load testing, and recovery validation. Use when testing system robustness.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: operations
  tags: [operations, chaos, testing, resilience]
---

# Chaos Scenario Simulation

## When to use this skill

Use when testing how systems behave under failure conditions.

## Chaos Scenarios

| Scenario | How to Simulate | Expected Behavior |
|----------|-----------------|-------------------|
| Database down | Stop DB container | Graceful error, retry |
| High latency | Network throttling | Timeout handling |
| Memory pressure | Limit container memory | Graceful degradation |
| Disk full | Fill temp storage | Write failure handling |

## Implementation

### Network Latency
```bash
# Add 500ms latency
tc qdisc add dev eth0 root netem delay 500ms
```

### Service Unavailability
```bash
# Block outgoing to specific service
iptables -A OUTPUT -d api.service.com -j DROP
```

### Load Testing
```bash
# k6 load test
k6 run --vus 100 --duration 30s script.js
```

## Chaos Testing Checklist

### Before
- [ ] Monitoring in place
- [ ] Rollback ready
- [ ] Team aware

### During
- [ ] Observe system behavior
- [ ] Check alerts fire correctly
- [ ] Verify user experience

### After
- [ ] Document findings
- [ ] Fix issues discovered
- [ ] Update runbooks

## Success Criteria

- [ ] System handles failures gracefully
- [ ] Alerts fire appropriately
- [ ] Recovery is automatic or documented
- [ ] No data loss during chaos
