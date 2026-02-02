---
name: nodejs-performance-tuning
description: Optimize Node.js performance with event loop management, memory tuning, clustering, and profiling. Use when applications need better throughput, lower latency, or reduced resource usage.
license: Apache-2.0
compatibility: Node.js 18+, works with all Node.js frameworks
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: backend
  runtime: nodejs
  platform: multi
  tags: [nodejs, performance, optimization, event-loop, memory, clustering]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Node.js Performance Tuning

## When to use this skill

Use this skill when Node.js applications need performance optimization for better throughput, lower latency, or reduced resource consumption.

**Primary Use Cases:**
- High-traffic API optimization
- Memory leak investigation
- CPU-bound task optimization
- Production performance tuning

**Trigger Keywords:**
Node.js performance, event loop, memory optimization, clustering, profiling, V8, garbage collection, throughput

## Prerequisites

### Required Knowledge
- Node.js async patterns
- Basic performance metrics (latency, throughput)
- Memory management concepts

## Instructions

### Step 1: Event Loop Monitoring

```typescript
// eventLoopMonitor.ts
import { monitorEventLoopDelay } from 'perf_hooks';

const histogram = monitorEventLoopDelay({ resolution: 20 });
histogram.enable();

setInterval(() => {
  console.log({
    min: histogram.min / 1e6,      // Convert to ms
    max: histogram.max / 1e6,
    mean: histogram.mean / 1e6,
    p99: histogram.percentile(99) / 1e6
  });
  histogram.reset();
}, 5000);
```

### Step 2: Memory Management

```typescript
// memoryMonitor.ts
function getMemoryUsage() {
  const usage = process.memoryUsage();
  return {
    heapUsed: Math.round(usage.heapUsed / 1024 / 1024) + 'MB',
    heapTotal: Math.round(usage.heapTotal / 1024 / 1024) + 'MB',
    external: Math.round(usage.external / 1024 / 1024) + 'MB',
    rss: Math.round(usage.rss / 1024 / 1024) + 'MB'
  };
}

// Monitor memory at intervals
setInterval(() => {
  console.log('Memory:', getMemoryUsage());
}, 30000);
```

### Step 3: Clustering for CPU Utilization

```typescript
// cluster.ts
import cluster from 'cluster';
import os from 'os';

const numCPUs = os.cpus().length;

if (cluster.isPrimary) {
  console.log(`Primary ${process.pid} is running`);
  
  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });
} else {
  // Workers share the TCP connection
  import('./server.js');
  console.log(`Worker ${process.pid} started`);
}
```

### Step 4: Stream Large Data

```typescript
// streaming.ts
import { createReadStream, createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import { createGzip } from 'zlib';

// Bad: Loading entire file into memory
async function processFileBad(path: string): Promise<Buffer> {
  const fs = await import('fs/promises');
  return fs.readFile(path); // Loads entire file!
}

// Good: Stream processing
async function processFileGood(input: string, output: string): Promise<void> {
  await pipeline(
    createReadStream(input),
    createGzip(),
    createWriteStream(output)
  );
}
```

### Step 5: Connection Pooling

```typescript
// connectionPool.ts
import { Pool } from 'pg';

// Create pool once, reuse connections
const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  max: 20,                    // Maximum connections
  idleTimeoutMillis: 30000,   // Close idle connections after 30s
  connectionTimeoutMillis: 2000
});

// Use pool.query() instead of new client for each query
async function queryDB(sql: string, params: unknown[]) {
  return pool.query(sql, params);
}
```

### Step 6: Caching Strategies

```typescript
// caching.ts
import { LRUCache } from 'lru-cache';

const cache = new LRUCache<string, unknown>({
  max: 500,                    // Max items
  ttl: 1000 * 60 * 5,         // 5 minute TTL
  updateAgeOnGet: true
});

async function getCachedData<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = cache.get(key);
  if (cached) return cached as T;
  
  const data = await fetcher();
  cache.set(key, data);
  return data;
}
```

## Examples

### Example 1: HTTP Server Optimization

```typescript
import http from 'http';

const server = http.createServer((req, res) => {
  res.end('OK');
});

server.keepAliveTimeout = 65000;  // Keep connections alive
server.headersTimeout = 66000;    // Headers timeout > keepAlive
server.maxConnections = 1000;     // Limit concurrent connections

server.listen(3000);
```

### Example 2: Worker Threads for CPU Tasks

```typescript
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';

if (isMainThread) {
  // Main thread - delegate CPU work
  function runWorker(data: unknown): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const worker = new Worker(__filename, { workerData: data });
      worker.on('message', resolve);
      worker.on('error', reject);
    });
  }
  
  // Use for CPU-intensive tasks
  const result = await runWorker({ numbers: [1, 2, 3, 4, 5] });
} else {
  // Worker thread - do CPU work
  const result = heavyComputation(workerData);
  parentPort?.postMessage(result);
}
```

## Edge Cases

### Case 1: Memory Leaks from Event Listeners

```typescript
// Bad: Listener accumulation
emitter.on('event', handler); // Called repeatedly without cleanup

// Good: Use once or remove listeners
emitter.once('event', handler);
// or
emitter.on('event', handler);
emitter.off('event', handler); // Cleanup
```

### Case 2: Blocking the Event Loop

```typescript
// Bad: Synchronous JSON parsing of large data
const data = JSON.parse(hugeJsonString);

// Good: Break up work or use worker thread
const { parse } = await import('json-stream-stringify');
```

## Troubleshooting

### Issue 1: Event Loop Lag

**Diagnosis**: Use `--inspect` and Chrome DevTools Timeline.

**Solution**: Move CPU work to worker threads, use async I/O.

### Issue 2: Memory Growing Continuously

**Diagnosis**: Heap snapshot comparison in DevTools.

**Solution**: Check for:
- Unclosed database connections
- Growing caches without limits
- Event listener accumulation

## Best Practices

1. **Use streams for large data** - Never load entire files into memory
2. **Pool database connections** - Reuse connections
3. **Cache expensive computations** - With TTL and size limits
4. **Cluster for multi-core** - Use all available CPUs
5. **Profile before optimizing** - Measure, don't guess

## Success Criteria

- [ ] Event loop lag under 100ms p99
- [ ] Memory stable under load
- [ ] All CPUs utilized via clustering
- [ ] No memory leaks over time
- [ ] Database connections pooled

## References

- [Node.js Performance Guide](https://nodejs.org/en/docs/guides/dont-block-the-event-loop/)
- [V8 Memory Management](https://v8.dev/blog/trash-talk)
- [Node.js Diagnostics](https://nodejs.org/en/docs/guides/diagnostics/)
