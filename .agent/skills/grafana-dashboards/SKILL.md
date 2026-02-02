---
name: grafana-dashboards
description: Design Grafana dashboards for monitoring applications. Covers dashboard structure, panels, PromQL queries, variables, and visualization best practices. Use when creating monitoring dashboards or visualizing Prometheus metrics.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Grafana 10+ and Prometheus data source.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: grafana
  category: observability
  runtime: multi
  platform: multi
  tags: [grafana, dashboards, visualization, monitoring, prometheus, promql]
allowed-tools: Bash(curl:*) Read Write
---

# Grafana Dashboards

## When to use this skill

Use this skill when creating Grafana dashboards for monitoring and visualizing metrics.

**Primary Use Cases:**
- Building operational dashboards for production services
- Visualizing Prometheus metrics with PromQL
- Creating SLO/SLI tracking dashboards
- Designing developer debugging dashboards

**Trigger Keywords:**
Grafana, dashboards, visualization, panels, PromQL, monitoring UI, metrics visualization

**Related Skills:**
- `prometheus-metrics-collection` - Collect metrics for visualization
- `alert-design-on-call` - Configure Grafana alerts

---

## Prerequisites

### Required Tools
- **Grafana** (version 10.0.0+)
- **Prometheus** (version 2.40+ as data source)

### Setup Steps

1. **Configure Prometheus data source**:
   ```bash
   curl -X POST http://admin:admin@localhost:3000/api/datasources \
     -H "Content-Type: application/json" \
     -d '{"name":"Prometheus","type":"prometheus","url":"http://prometheus:9090","access":"proxy","isDefault":true}'
   ```

---

## Instructions

### Step 1: Create Dashboard JSON Structure

```json
{
  "dashboard": {
    "title": "Application Overview",
    "tags": ["production"],
    "refresh": "30s",
    "time": { "from": "now-1h", "to": "now" },
    "templating": {
      "list": [
        {
          "name": "job",
          "type": "query",
          "query": "label_values(up, job)",
          "refresh": 1
        }
      ]
    },
    "panels": []
  }
}
```

### Step 2: Add RED Metrics Panels

```json
{
  "panels": [
    {
      "id": 1,
      "title": "Request Rate",
      "type": "timeseries",
      "gridPos": { "h": 8, "w": 8, "x": 0, "y": 0 },
      "targets": [
        {
          "expr": "sum(rate(http_requests_total{job=\"$job\"}[5m])) by (route)",
          "legendFormat": "{{route}}"
        }
      ],
      "fieldConfig": { "defaults": { "unit": "reqps" } }
    },
    {
      "id": 2,
      "title": "Error Rate",
      "type": "timeseries",
      "gridPos": { "h": 8, "w": 8, "x": 8, "y": 0 },
      "targets": [
        {
          "expr": "sum(rate(http_requests_total{status_code=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m])) * 100",
          "legendFormat": "Error %"
        }
      ],
      "fieldConfig": { "defaults": { "unit": "percent" } }
    },
    {
      "id": 3,
      "title": "Latency P99",
      "type": "timeseries",
      "gridPos": { "h": 8, "w": 8, "x": 16, "y": 0 },
      "targets": [
        {
          "expr": "histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))",
          "legendFormat": "p99"
        }
      ],
      "fieldConfig": { "defaults": { "unit": "s" } }
    }
  ]
}
```

### Step 3: Deploy Dashboard

```bash
curl -X POST "http://localhost:3000/api/dashboards/db" \
  -H "Authorization: Bearer $GRAFANA_API_KEY" \
  -H "Content-Type: application/json" \
  -d @dashboard.json
```

---

## Examples

### Example 1: Service Health Dashboard

```json
{
  "dashboard": {
    "uid": "service-health",
    "title": "Service Health",
    "panels": [
      {
        "title": "Availability",
        "type": "gauge",
        "targets": [{ "expr": "(1 - rate(http_errors_total[24h]) / rate(http_requests_total[24h])) * 100" }],
        "fieldConfig": { "defaults": { "unit": "percent", "min": 99, "max": 100 } }
      }
    ]
  }
}
```

### Example 2: Infrastructure Dashboard

```json
{
  "panels": [
    {
      "title": "CPU Usage",
      "type": "timeseries",
      "targets": [{ "expr": "rate(process_cpu_seconds_total[5m]) * 100" }],
      "fieldConfig": { "defaults": { "unit": "percent" } }
    },
    {
      "title": "Memory Usage",
      "type": "timeseries",
      "targets": [{ "expr": "process_resident_memory_bytes" }],
      "fieldConfig": { "defaults": { "unit": "bytes" } }
    }
  ]
}
```

---

## Edge Cases

### Case 1: No Data

**Handling:**
```json
{ "fieldConfig": { "defaults": { "noValue": "No data" } } }
```

### Case 2: High Cardinality

**Resolution:** Use `topk()` to limit series:
```promql
topk(10, sum(rate(http_requests_total[5m])) by (route))
```

---

## Troubleshooting

### Issue: Dashboard Loading Slowly

**Solution:** Use `$__rate_interval` and limit `maxDataPoints`:
```json
{ "targets": [{ "expr": "sum(rate(metric[$__rate_interval]))" }], "maxDataPoints": 1000 }
```

### Issue: Variables Empty

**Solution:** Ensure query returns values and set `refresh: 2`.

---

## Best Practices

1. **Consistent Structure**: Key metrics at top, details below
2. **Use Variables**: Enable reuse across environments
3. **Set Thresholds**: Visual cues for issue identification

---

## Success Criteria

- [ ] Dashboard loads within 3 seconds
- [ ] All panels display valid data
- [ ] Variables filter correctly
- [ ] Appropriate thresholds configured

---

## References

- [Grafana Documentation](https://grafana.com/docs/grafana/latest/)
- [PromQL Reference](https://prometheus.io/docs/prometheus/latest/querying/basics/)
