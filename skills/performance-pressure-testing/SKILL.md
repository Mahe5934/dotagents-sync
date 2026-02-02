---
name: performance-pressure-testing
description: Meta-skill for validating application performance under pressure. Covers load testing, stress testing, capacity planning, and identifying bottlenecks. Use when preparing for production launch or validating scalability.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: meta
  tags: [meta-skill, performance, load-testing, stress-testing, capacity]
allowed-tools: Read Write Bash(*)
---

# Performance Pressure Testing

## When to use this skill

Use this skill when validating application performance under load.

**Primary Use Cases:**
- Pre-production load testing
- Capacity planning
- Identifying performance bottlenecks
- Validating SLO compliance under load

**Trigger Keywords:**
Load testing, stress testing, performance testing, capacity planning, k6, artillery

---

## Prerequisites

```bash
# Install k6 load testing tool
brew install k6
# or
npm install -g k6

# Install artillery
npm install -g artillery
```

---

## Instructions

### Step 1: Define Performance Requirements

```yaml
# performance-requirements.yml
endpoints:
  /api/users:
    p95_latency_ms: 100
    p99_latency_ms: 200
    error_rate_percent: 0.1
    rps_target: 1000
    
  /api/orders:
    p95_latency_ms: 200
    p99_latency_ms: 500
    error_rate_percent: 0.5
    rps_target: 500
```

### Step 2: Create k6 Load Test

```javascript
// load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const latency = new Trend('latency');

export const options = {
  stages: [
    { duration: '2m', target: 100 },  // Ramp up
    { duration: '5m', target: 100 },  // Steady state
    { duration: '2m', target: 200 },  // Peak load
    { duration: '1m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<200', 'p(99)<500'],
    errors: ['rate<0.01'],
  },
};

export default function () {
  const res = http.get('http://localhost:3000/api/users');
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 200ms': (r) => r.timings.duration < 200,
  });
  
  errorRate.add(res.status !== 200);
  latency.add(res.timings.duration);
  
  sleep(1);
}
```

### Step 3: Run Tests and Analyze

```bash
# Run load test
k6 run load-test.js --out json=results.json

# Generate HTML report
k6 run load-test.js --out web-dashboard
```

### Step 4: Performance Review Checklist

- [ ] Baseline performance established
- [ ] Target load tested successfully
- [ ] Peak load behavior documented
- [ ] Bottlenecks identified
- [ ] Resource limits hit and documented
- [ ] Scaling characteristics understood
- [ ] Recovery time measured

---

## Examples

### Example 1: Spike Test

```javascript
export const options = {
  stages: [
    { duration: '1m', target: 10 },    // Normal load
    { duration: '10s', target: 500 },  // Spike!
    { duration: '2m', target: 500 },   // Stay at spike
    { duration: '10s', target: 10 },   // Back to normal
    { duration: '1m', target: 10 },    // Recovery
  ],
};
```

### Example 2: Soak Test

```javascript
export const options = {
  stages: [
    { duration: '5m', target: 100 },
    { duration: '4h', target: 100 },  // Extended duration
    { duration: '5m', target: 0 },
  ],
};
```

---

## Best Practices

1. **Test in Production-Like Environment**: Use similar resources
2. **Monitor During Tests**: Watch metrics, logs, traces
3. **Test Regularly**: Catch regressions early

---

## Success Criteria

- [ ] Performance requirements defined
- [ ] Load tests passing thresholds
- [ ] Bottlenecks identified and documented
- [ ] Scaling limits understood

---

## References

- [k6 Documentation](https://k6.io/docs/)
- [Artillery Documentation](https://artillery.io/docs/)
