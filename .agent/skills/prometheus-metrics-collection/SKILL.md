---
name: prometheus-metrics-collection
description: Instrument Node.js applications with Prometheus metrics for observability. Covers custom counters, histograms, gauges, metric endpoints, and best practices for production monitoring. Use when implementing metrics collection, exposing /metrics endpoints, or integrating with Prometheus/Grafana monitoring stacks.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, prom-client library, and Prometheus server for scraping.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: observability
  runtime: nodejs
  platform: multi
  tags: [prometheus, metrics, monitoring, observability, instrumentation, node.js, prom-client]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# Prometheus Metrics Collection

## When to use this skill

Use this skill when you need to instrument Node.js applications with Prometheus-compatible metrics for production monitoring and observability.

**Primary Use Cases:**
- Adding application metrics to Node.js/Express/Fastify/Hono APIs
- Exposing `/metrics` endpoints for Prometheus scraping
- Tracking request latencies, error rates, and throughput
- Creating custom business metrics and KPIs
- Implementing RED metrics (Rate, Errors, Duration)
- Monitoring resource utilization and application health

**Trigger Keywords:**
Prometheus, metrics, monitoring, instrumentation, prom-client, counters, histograms, gauges, /metrics endpoint, observability, RED metrics, SLI, SLO, application metrics, performance monitoring

**Applicable Situations:**
- **API Monitoring**: Track request counts, latencies, and error rates
- **Business Metrics**: Monitor user signups, transactions, or custom KPIs
- **Resource Tracking**: Measure connection pool usage, queue depths, cache hit rates
- **SLI/SLO Monitoring**: Implement Service Level Indicators for reliability tracking
- **Microservices Observability**: Unified metrics across distributed services
- **Performance Baselines**: Establish and track performance benchmarks

**Related Skills:**
- `grafana-dashboards` - Visualize collected metrics
- `alert-design-on-call` - Define alerts based on metrics
- `distributed-tracing` - Correlate metrics with traces
- `pino-structured-logging` - Combine metrics with logs

**When NOT to use:**
- For log aggregation (use logging skills instead)
- For distributed tracing (use tracing skills)
- When using managed APM solutions like Datadog or New Relic
- For simple applications without monitoring requirements

---

## Prerequisites

### Required Tools
- **Node.js** (version 18.0.0 or higher)
- **npm** (version 8.0.0 or higher) or pnpm
- **Prometheus** (version 2.40+ for scraping)

### Required Packages

```bash
# Core Prometheus client
npm install prom-client@^15.1.0

# For Express applications
npm install express@^4.18.0

# For Fastify applications  
npm install fastify@^4.28.0 @fastify/metrics@^11.0.0

# Development dependencies
npm install --save-dev @types/node@^20.11.0 typescript@^5.3.0
```

### Environment Requirements
- Operating System: Linux, macOS, or Windows
- Runtime: Node.js 18+ LTS
- Memory: 512MB minimum (metrics add ~10-50MB overhead)
- Network: Prometheus server must reach /metrics endpoint

### Prior Knowledge
- Understanding of HTTP servers and middleware
- Basic knowledge of Prometheus metric types
- Familiarity with monitoring concepts

### Setup Steps

1. **Install prom-client**:
   ```bash
   npm install prom-client
   ```

2. **Verify installation**:
   ```bash
   node -e "console.log(require('prom-client').register.metrics())"
   ```

3. **Configure Prometheus to scrape your application** (prometheus.yml):
   ```yaml
   scrape_configs:
     - job_name: 'nodejs-app'
       static_configs:
         - targets: ['localhost:3000']
       metrics_path: /metrics
       scrape_interval: 15s
   ```

---

## Instructions

### Step 1: Initialize Default Metrics

Enable default Node.js metrics (CPU, memory, event loop, GC).

```typescript
// metrics.ts
import client from 'prom-client';

// Create a Registry to store metrics
const register = new client.Registry();

// Add default metrics (nodejs_*, process_*)
client.collectDefaultMetrics({
  register,
  prefix: 'app_',
  gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
});

// Add application info metric
const appInfo = new client.Gauge({
  name: 'app_info',
  help: 'Application information',
  labelNames: ['version', 'node_version', 'environment'],
  registers: [register],
});

appInfo.set(
  {
    version: process.env.APP_VERSION || '1.0.0',
    node_version: process.version,
    environment: process.env.NODE_ENV || 'development',
  },
  1
);

export { register, client };
```

**Expected Output:**
```
# HELP app_info Application information
# TYPE app_info gauge
app_info{version="1.0.0",node_version="v20.10.0",environment="production"} 1

# HELP app_nodejs_active_handles_total Number of active handles
# TYPE app_nodejs_active_handles_total gauge
app_nodejs_active_handles_total 5
```

**Why this step:**
- Default metrics provide out-of-box visibility into Node.js runtime
- Prefix prevents metric name collisions
- App info metric enables version tracking in dashboards

### Step 2: Create Custom Application Metrics

Define counters, histograms, and gauges for application-specific metrics.

```typescript
// metrics.ts (continued)

// HTTP Request Counter
export const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

// HTTP Request Duration Histogram
export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register],
});

// Active Connections Gauge
export const activeConnections = new client.Gauge({
  name: 'http_active_connections',
  help: 'Number of active HTTP connections',
  registers: [register],
});

// Business Metric Example
export const ordersCreated = new client.Counter({
  name: 'orders_created_total',
  help: 'Total number of orders created',
  labelNames: ['payment_method', 'region'],
  registers: [register],
});

// Database Connection Pool Gauge
export const dbPoolConnections = new client.Gauge({
  name: 'db_pool_connections',
  help: 'Database connection pool status',
  labelNames: ['state'], // 'active', 'idle', 'waiting'
  registers: [register],
});
```

**Metric Type Selection Guide:**
- **Counter**: Values that only increase (requests, errors, completions)
- **Gauge**: Values that can go up/down (connections, queue depth, temperature)
- **Histogram**: Observe value distributions (latencies, sizes)
- **Summary**: Similar to histogram but calculates percentiles client-side

### Step 3: Implement Metrics Middleware

Create middleware to automatically track HTTP metrics.

```typescript
// metricsMiddleware.ts
import { Request, Response, NextFunction } from 'express';
import {
  httpRequestsTotal,
  httpRequestDuration,
  activeConnections,
} from './metrics';

export function metricsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Skip metrics endpoint itself
  if (req.path === '/metrics') {
    next();
    return;
  }

  // Track active connections
  activeConnections.inc();

  // Start timer
  const startTime = process.hrtime.bigint();

  // Capture original end function
  const originalEnd = res.end.bind(res);

  // Override response end
  res.end = function (chunk?: any, encoding?: any, callback?: any): Response {
    // Calculate duration
    const endTime = process.hrtime.bigint();
    const durationSeconds = Number(endTime - startTime) / 1e9;

    // Normalize route for metrics
    const route = normalizeRoute(req.route?.path || req.path);
    const labels = {
      method: req.method,
      route,
      status_code: res.statusCode.toString(),
    };

    // Record metrics
    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, durationSeconds);
    activeConnections.dec();

    return originalEnd(chunk, encoding, callback);
  };

  next();
}

// Normalize routes to prevent high cardinality
function normalizeRoute(path: string): string {
  return path
    .replace(/\/\d+/g, '/:id')           // /users/123 -> /users/:id
    .replace(/\/[a-f0-9-]{36}/gi, '/:uuid') // UUIDs
    .replace(/\/[a-f0-9]{24}/gi, '/:id')   // MongoDB ObjectIds
    || '/';
}
```

### Step 4: Expose Metrics Endpoint

Create the `/metrics` endpoint for Prometheus scraping.

```typescript
// server.ts
import express from 'express';
import { register } from './metrics';
import { metricsMiddleware } from './metricsMiddleware';

const app = express();

// Apply metrics middleware to all routes
app.use(metricsMiddleware);

// Metrics endpoint for Prometheus
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).end('Error generating metrics');
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// Example API routes
app.get('/api/users', (req, res) => {
  res.json([{ id: 1, name: 'User 1' }]);
});

app.get('/api/users/:id', (req, res) => {
  res.json({ id: req.params.id, name: 'User' });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
  console.log('Metrics available at http://localhost:3000/metrics');
});
```

**Verification:**
```bash
# Start server
node server.js &

# Make test requests
curl http://localhost:3000/api/users
curl http://localhost:3000/api/users/123

# Check metrics
curl http://localhost:3000/metrics | grep http_request
```

**Expected Output:**
```
# HELP http_requests_total Total number of HTTP requests
# TYPE http_requests_total counter
http_requests_total{method="GET",route="/api/users",status_code="200"} 1
http_requests_total{method="GET",route="/api/users/:id",status_code="200"} 1

# HELP http_request_duration_seconds Duration of HTTP requests in seconds
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{method="GET",route="/api/users",status_code="200",le="0.01"} 1
http_request_duration_seconds_sum{method="GET",route="/api/users",status_code="200"} 0.002
http_request_duration_seconds_count{method="GET",route="/api/users",status_code="200"} 1
```

---

## Examples

### Example 1: Fastify Integration with @fastify/metrics

**Scenario**: Add Prometheus metrics to a Fastify application.

```typescript
// fastify-server.ts
import Fastify from 'fastify';
import metricsPlugin from '@fastify/metrics';

const fastify = Fastify({ logger: true });

// Register metrics plugin
await fastify.register(metricsPlugin, {
  endpoint: '/metrics',
  defaultMetrics: { enabled: true },
  routeMetrics: {
    enabled: true,
    groupStatusCodes: true,
    routeBlacklist: ['/health', '/metrics'],
  },
});

// Custom business metric
const ordersCounter = fastify.metrics.client.Counter({
  name: 'orders_total',
  help: 'Total orders placed',
  labelNames: ['status'],
});

fastify.post('/orders', async (request, reply) => {
  // Business logic
  ordersCounter.inc({ status: 'created' });
  return { orderId: '12345' };
});

fastify.get('/health', async () => ({ status: 'ok' }));

await fastify.listen({ port: 3000 });
```

**Test:**
```bash
curl -X POST http://localhost:3000/orders
curl http://localhost:3000/metrics | grep orders_total
```

**Expected Output:**
```
# HELP orders_total Total orders placed
# TYPE orders_total counter
orders_total{status="created"} 1
```

### Example 2: Database Connection Pool Metrics

**Scenario**: Monitor PostgreSQL connection pool health.

```typescript
// dbMetrics.ts
import client, { Gauge } from 'prom-client';
import { Pool } from 'pg';

const pool = new Pool({
  host: 'localhost',
  database: 'myapp',
  max: 20,
  idleTimeoutMillis: 30000,
});

// Connection pool metrics
const dbPoolTotal = new Gauge({
  name: 'db_pool_connections_total',
  help: 'Total database pool size',
});

const dbPoolIdle = new Gauge({
  name: 'db_pool_connections_idle',
  help: 'Idle database connections',
});

const dbPoolWaiting = new Gauge({
  name: 'db_pool_connections_waiting',
  help: 'Waiting database clients',
});

const dbQueryDuration = new client.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Database query duration',
  labelNames: ['operation', 'table'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
});

// Update pool metrics periodically
function updatePoolMetrics() {
  dbPoolTotal.set(pool.totalCount);
  dbPoolIdle.set(pool.idleCount);
  dbPoolWaiting.set(pool.waitingCount);
}

// Update every 5 seconds
setInterval(updatePoolMetrics, 5000);

// Instrumented query function
export async function query<T>(
  sql: string,
  params: any[],
  operation: string,
  table: string
): Promise<T> {
  const timer = dbQueryDuration.startTimer({ operation, table });
  try {
    const result = await pool.query(sql, params);
    return result.rows as T;
  } finally {
    timer();
  }
}

// Usage
async function getUsers() {
  return query('SELECT * FROM users', [], 'select', 'users');
}
```

**Expected Metrics:**
```
# HELP db_pool_connections_total Total database pool size
db_pool_connections_total 20

# HELP db_pool_connections_idle Idle database connections
db_pool_connections_idle 18

# HELP db_query_duration_seconds Database query duration
db_query_duration_seconds_bucket{operation="select",table="users",le="0.01"} 45
```

---

## Edge Cases

### Case 1: High Cardinality Labels

**Scenario**: Using user IDs or request IDs as metric labels causes memory explosion.

**Symptoms:**
- Prometheus OOM errors
- Scrape timeouts
- Metrics endpoint response grows unboundedly

**Handling Strategy:**
```typescript
// BAD: High cardinality - DON'T DO THIS
httpRequestsTotal.inc({ 
  method: 'GET', 
  user_id: request.userId  // Millions of unique values!
});

// GOOD: Use bounded labels
httpRequestsTotal.inc({ 
  method: 'GET', 
  user_type: 'premium',  // Limited set of values
  region: 'us-east-1'    // Limited set of values
});

// GOOD: Aggregate high-cardinality data differently
const userRequestsTotal = new Counter({
  name: 'user_requests_total',
  help: 'Total requests by user type',
  labelNames: ['user_type'],  // 'free', 'premium', 'enterprise'
});
```

**Prevention:**
- Limit labels to known sets (regions, tiers, status codes)
- Use histograms for per-user latency tracking
- Log user-specific data instead of metricizing

### Case 2: Metrics Endpoint Performance

**Scenario**: /metrics endpoint becomes slow with many metrics.

**Root Cause**: Synchronous metric collection blocks event loop.

**Resolution:**
```typescript
// Use async metrics generation
app.get('/metrics', async (req, res) => {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timeout')), 5000)
  );

  try {
    const metricsPromise = register.metrics();
    const metrics = await Promise.race([metricsPromise, timeout]);
    res.set('Content-Type', register.contentType);
    res.end(metrics);
  } catch (error) {
    res.status(503).end('Metrics temporarily unavailable');
  }
});

// Implement caching for expensive metrics
let cachedMetrics = '';
let cacheTime = 0;
const CACHE_TTL = 10000; // 10 seconds

app.get('/metrics', async (req, res) => {
  const now = Date.now();
  if (now - cacheTime > CACHE_TTL) {
    cachedMetrics = await register.metrics();
    cacheTime = now;
  }
  res.set('Content-Type', register.contentType);
  res.end(cachedMetrics);
});
```

---

## Troubleshooting

### Issue 1: Prometheus Not Scraping Metrics

**Symptom:**
```
level=warn msg="Scrape failed" err="Get http://localhost:3000/metrics: dial tcp connection refused"
```

**Possible Causes:**
1. Application not running or wrong port
2. Firewall blocking Prometheus
3. Metrics endpoint path mismatch

**Solution:**
```bash
# Verify endpoint is accessible
curl -v http://localhost:3000/metrics

# Check Prometheus target status
curl http://prometheus:9090/api/v1/targets | jq '.data.activeTargets'

# Verify prometheus.yml configuration
cat prometheus.yml | grep -A5 "job_name: 'nodejs'"
```

### Issue 2: Duplicate Metric Registration Error

**Symptom:**
```
Error: A metric with name http_requests_total has already been registered
```

**Cause:** Metrics registered multiple times (common with hot reload).

**Solution:**
```typescript
// Use getOrCreateMetric pattern
function getOrCreateCounter(name: string, help: string, labels: string[]) {
  const existing = register.getSingleMetric(name);
  if (existing) {
    return existing as Counter<string>;
  }
  return new Counter({ name, help, labelNames: labels, registers: [register] });
}

// Or clear registry on hot reload (development only)
if (process.env.NODE_ENV !== 'production') {
  register.clear();
}
```

### Issue 3: Missing Histogram Buckets

**Symptom:** All requests fall into single bucket.

**Cause:** Default buckets don't match response time distribution.

**Solution:**
```typescript
// Analyze your latency distribution first
// Then define appropriate buckets

// For fast APIs (sub-100ms):
const fastApiBuckets = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1];

// For slower operations (seconds):
const slowOpBuckets = [0.1, 0.5, 1, 2.5, 5, 10, 30, 60];

// Create histogram with appropriate buckets
const requestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Request duration',
  buckets: fastApiBuckets,
});
```

---

## Best Practices

### 1. Follow Prometheus Naming Conventions

**Why:** Consistent naming enables automated dashboards and alerts.

```typescript
// GOOD: snake_case, suffix indicates unit
const httpRequestDurationSeconds = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
});

const requestSizeBytes = new Histogram({
  name: 'http_request_size_bytes',
  help: 'HTTP request body size in bytes',
});

const requestsTotal = new Counter({
  name: 'http_requests_total',  // _total suffix for counters
  help: 'Total HTTP requests',
});

// BAD: Mixed case, missing units
const RequestDuration = new Histogram({
  name: 'HTTPRequestDuration',  // Wrong
  name: 'request_duration',      // Missing unit
});
```

### 2. Implement Rate-Error-Duration (RED) Metrics

**Why:** RED method provides essential service health signals.

```typescript
// Rate: Request throughput
export const requestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route'],
});

// Errors: Error rate
export const errorsTotal = new Counter({
  name: 'http_errors_total',
  help: 'Total HTTP errors',
  labelNames: ['method', 'route', 'error_type'],
});

// Duration: Latency distribution
export const requestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Request latency',
  labelNames: ['method', 'route'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

// Calculate error rate: rate(http_errors_total[5m]) / rate(http_requests_total[5m])
// Calculate p99 latency: histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m]))
```

### 3. Use Label Guidelines

**Why:** Prevents high cardinality and ensures useful aggregations.

```typescript
// GOOD: Bounded label values
const labels = {
  method: req.method,                         // GET, POST, PUT, DELETE, etc.
  status_code: String(res.statusCode),        // 200, 404, 500, etc.
  route: normalizeRoute(req.path),            // /users/:id, /orders/:id
  region: process.env.AWS_REGION || 'local',  // us-east-1, eu-west-1
  environment: process.env.NODE_ENV,          // production, staging
};

// BAD: Unbounded label values
const badLabels = {
  request_id: req.id,       // Unique per request!
  user_id: req.userId,      // Millions of users!
  timestamp: Date.now(),    // Always unique!
  path: req.path,           // /users/abc123 creates infinite labels
};
```

---

## Success Criteria

**Functional Requirements:**
- [ ] Default Node.js metrics are collected (CPU, memory, event loop)
- [ ] Custom HTTP metrics track requests, errors, and latency
- [ ] /metrics endpoint returns valid Prometheus text format
- [ ] Metrics include appropriate labels without high cardinality

**Non-Functional Requirements:**
- [ ] Metrics endpoint responds in < 100ms
- [ ] Memory overhead < 50MB for typical metric cardinality
- [ ] Zero metric loss during normal operation

**Observability Requirements:**
- [ ] RED metrics implemented (Rate, Errors, Duration)
- [ ] Business metrics defined for key operations
- [ ] Resource utilization metrics available (connections, pools)

**Validation Commands:**
```bash
# Verify metrics endpoint
curl -s http://localhost:3000/metrics | head -50

# Check specific metric
curl -s http://localhost:3000/metrics | grep http_requests_total

# Validate Prometheus format
curl -s http://localhost:3000/metrics | promtool check metrics

# Test scrape performance
time curl -s http://localhost:3000/metrics > /dev/null
```

---

## References

### Official Documentation
- [Prometheus Client Library (prom-client)](https://github.com/siimon/prom-client)
- [Prometheus Data Model](https://prometheus.io/docs/concepts/data_model/)
- [Prometheus Best Practices](https://prometheus.io/docs/practices/naming/)

### Additional Reading
- [RED Method for Monitoring](https://www.weave.works/blog/the-red-method-key-metrics-for-microservices-architecture/)
- [USE Method for Resources](http://www.brendangregg.com/usemethod.html)
- [Histogram Bucket Selection](https://prometheus.io/docs/practices/histograms/)

### Related Skills
- [grafana-dashboards](../grafana-dashboards/SKILL.md)
- [alert-design-on-call](../alert-design-on-call/SKILL.md)
- [distributed-tracing](../distributed-tracing/SKILL.md)
