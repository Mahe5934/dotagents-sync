---
name: nodejs-event-loop
description: Master the Node.js event loop architecture for building high-performance, non-blocking applications. Covers event loop phases, microtasks, macrotasks, process.nextTick, setImmediate, and blocking operation prevention. Use when debugging async behavior, optimizing throughput, or understanding Node.js execution order.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+ runtime.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: backend
  runtime: nodejs
  platform: multi
  tags: [nodejs, event-loop, async, performance, concurrency, non-blocking]
allowed-tools: Bash(node:*) Bash(npm:*) Read Write
---

# Node.js Event Loop

## When to use this skill

Use this skill when you need to understand, debug, or optimize the asynchronous execution model in Node.js applications.

**Primary Use Cases:**
- Debugging unexpected execution order in async code
- Optimizing application throughput and responsiveness
- Understanding why certain callbacks execute before others
- Preventing event loop blocking in CPU-intensive operations
- Building real-time applications with predictable timing

**Trigger Keywords:**
event loop, Node.js async, process.nextTick, setImmediate, microtasks, macrotasks, callback queue, libuv, non-blocking I/O, event-driven, async execution order, blocking the event loop, event loop phases

**Applicable Situations:**
- **Async Debugging**: Understanding why `Promise.then()` executes before `setTimeout()`
- **Performance Issues**: Application becomes unresponsive under load
- **CPU-Intensive Work**: Need to process large datasets without blocking
- **Real-time Apps**: WebSocket servers requiring low latency
- **Task Scheduling**: Choosing between `setImmediate`, `setTimeout`, and `process.nextTick`
- **Memory Leaks**: Uncleared timers or event listeners accumulating

**Related Skills:**
- `nodejs-performance-tuning` - Broader performance optimization
- `bun-optimization` - Alternative runtime with different event loop
- `websocket-production-patterns` - Real-time event handling

**When NOT to use:**
- For general async/await patterns without event loop concerns
- When using Bun runtime (different event loop implementation)
- For simple Promise chains without timing requirements
- When building synchronous CLI tools

---

## Prerequisites

### Required Tools
- **Node.js** (version 18.0.0 or higher)
- **npm** (version 8.0.0 or higher)

### Required Packages
```bash
# No external packages required - using Node.js built-ins
# For visualization/debugging:
npm install clinic@^13.0.0  # Optional: performance profiling
```

### Environment Requirements
- **Operating System**: Linux, macOS, or Windows
- **Runtime**: Node.js 18+ (LTS recommended)
- **Memory**: Minimum 256MB RAM for basic applications
- **CPU**: Understanding varies by core count for worker threads

### Prior Knowledge
- Understanding of JavaScript promises and async/await
- Familiarity with callbacks and asynchronous programming
- Basic knowledge of operating system I/O concepts
- Awareness of single-threaded execution model

### Setup Steps

1. **Verify Node.js version**:
   ```bash
   node --version
   # Should output: v18.0.0 or higher
   ```

2. **Create test file for event loop experiments**:
   ```bash
   touch event-loop-demo.js
   ```

3. **Enable async stack traces** (for debugging):
   ```bash
   node --async-stack-traces event-loop-demo.js
   ```

---

## Instructions

### Step 1: Understand Event Loop Phases

The Node.js event loop consists of six distinct phases that execute in order.

```javascript
// eventLoopPhases.js
// Demonstrates the six phases of the Node.js event loop

console.log('=== Event Loop Phase Demonstration ===\n');

// Phase 1: Timers - executes callbacks scheduled by setTimeout/setInterval
setTimeout(() => {
  console.log('1. TIMERS PHASE: setTimeout callback');
}, 0);

// Phase 2: Pending callbacks - executes I/O callbacks deferred from previous loop
// (handled internally by libuv, not directly schedulable)

// Phase 3: Idle, prepare - internal use only

// Phase 4: Poll - retrieves new I/O events, executes I/O callbacks
const fs = require('fs');
fs.readFile(__filename, () => {
  console.log('4. POLL PHASE: fs.readFile callback (I/O)');
  
  // setImmediate inside I/O callback runs in check phase
  setImmediate(() => {
    console.log('5. CHECK PHASE: setImmediate inside I/O');
  });
  
  // setTimeout inside I/O callback runs in next timers phase
  setTimeout(() => {
    console.log('1. TIMERS PHASE: setTimeout inside I/O (next tick)');
  }, 0);
});

// Phase 5: Check - executes setImmediate callbacks
setImmediate(() => {
  console.log('5. CHECK PHASE: setImmediate callback');
});

// Phase 6: Close callbacks - executes close event callbacks
// Example: socket.on('close', ...)

// Microtasks: process.nextTick and Promises run between phases
process.nextTick(() => {
  console.log('MICROTASK: process.nextTick (runs before any phase)');
});

Promise.resolve().then(() => {
  console.log('MICROTASK: Promise.then (runs after nextTick)');
});

console.log('SYNC: Synchronous code executes first\n');
```

**Expected Output:**
```
=== Event Loop Phase Demonstration ===

SYNC: Synchronous code executes first

MICROTASK: process.nextTick (runs before any phase)
MICROTASK: Promise.then (runs after nextTick)
1. TIMERS PHASE: setTimeout callback
5. CHECK PHASE: setImmediate callback
4. POLL PHASE: fs.readFile callback (I/O)
5. CHECK PHASE: setImmediate inside I/O
1. TIMERS PHASE: setTimeout inside I/O (next tick)
```

**Why this step**: Understanding the phase order is crucial for predicting callback execution order and debugging async timing issues.

### Step 2: Master Microtask Queue Priority

Microtasks (process.nextTick and Promises) have priority over macrotasks.

```javascript
// microtaskPriority.js
// Demonstrates microtask queue behavior

console.log('=== Microtask Priority Demo ===\n');

// Macrotasks (timers)
setTimeout(() => console.log('setTimeout 1'), 0);
setTimeout(() => console.log('setTimeout 2'), 0);

// Microtasks - always run before next macrotask
Promise.resolve()
  .then(() => console.log('Promise 1'))
  .then(() => console.log('Promise 2'))
  .then(() => {
    // Scheduling more microtasks from within microtasks
    Promise.resolve().then(() => console.log('Promise 3 (nested)'));
  });

// process.nextTick has HIGHEST priority (runs before Promises)
process.nextTick(() => {
  console.log('nextTick 1');
  // Nested nextTick still runs before Promises
  process.nextTick(() => console.log('nextTick 2 (nested)'));
});

// queueMicrotask is equivalent to Promise.resolve().then()
queueMicrotask(() => console.log('queueMicrotask'));

console.log('Synchronous end\n');
```

**Expected Output:**
```
=== Microtask Priority Demo ===

Synchronous end

nextTick 1
nextTick 2 (nested)
Promise 1
queueMicrotask
Promise 2
Promise 3 (nested)
setTimeout 1
setTimeout 2
```

**Why this step**: Microtask starvation can block I/O if too many microtasks are scheduled. Understanding priority helps prevent performance issues.

### Step 3: Prevent Event Loop Blocking

Long synchronous operations block the entire event loop.

```javascript
// blockingPrevention.js
// Demonstrates blocking and how to prevent it

const { setImmediate } = require('timers/promises');

console.log('=== Blocking Prevention Demo ===\n');

// BAD: Blocking synchronous loop
function blockingSum(n) {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += i;
  }
  return sum;
}

// GOOD: Non-blocking chunked processing
async function nonBlockingSum(n, chunkSize = 100000) {
  let sum = 0;
  let i = 0;
  
  while (i < n) {
    const end = Math.min(i + chunkSize, n);
    
    // Process chunk synchronously
    for (; i < end; i++) {
      sum += i;
    }
    
    // Yield to event loop after each chunk
    await setImmediate();
  }
  
  return sum;
}

// BETTER: Worker Threads for CPU-intensive work
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

function workerSum(n) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(__filename, {
      workerData: { n }
    });
    
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}

if (!isMainThread) {
  // Worker thread code
  const { n } = workerData;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += i;
  }
  parentPort.postMessage(sum);
} else {
  // Main thread demonstration
  (async () => {
    const n = 10_000_000;
    
    // Measure blocking version
    console.log('Testing blocking sum...');
    const start1 = Date.now();
    const result1 = blockingSum(n);
    console.log(`Blocking: ${result1} in ${Date.now() - start1}ms`);
    
    // Measure non-blocking version
    console.log('\nTesting non-blocking sum...');
    const start2 = Date.now();
    const result2 = await nonBlockingSum(n);
    console.log(`Non-blocking: ${result2} in ${Date.now() - start2}ms`);
    
    // Measure worker thread version
    console.log('\nTesting worker thread sum...');
    const start3 = Date.now();
    const result3 = await workerSum(n);
    console.log(`Worker thread: ${result3} in ${Date.now() - start3}ms`);
  })();
}
```

**Expected Output:**
```
Testing blocking sum...
Blocking: 49999995000000 in 45ms

Testing non-blocking sum...
Non-blocking: 49999995000000 in 120ms

Testing worker thread sum...
Worker thread: 49999995000000 in 55ms
```

**Why this step**: Blocking operations cause all I/O, timers, and callbacks to stall. Use chunking or worker threads for CPU-intensive tasks.

### Step 4: Implement Event Loop Monitoring

Monitor event loop lag to detect performance issues.

```javascript
// eventLoopMonitor.js
// Production-ready event loop monitoring

class EventLoopMonitor {
  constructor(options = {}) {
    this.threshold = options.threshold || 100; // ms
    this.interval = options.interval || 1000; // ms
    this.samples = [];
    this.maxSamples = options.maxSamples || 60;
    this.timer = null;
    this.lastCheck = process.hrtime.bigint();
  }

  start() {
    const check = () => {
      const now = process.hrtime.bigint();
      const expected = BigInt(this.interval * 1_000_000); // Convert to nanoseconds
      const actual = now - this.lastCheck;
      const lag = Number(actual - expected) / 1_000_000; // Convert to ms
      
      this.lastCheck = now;
      this.samples.push({
        timestamp: Date.now(),
        lag: Math.max(0, lag)
      });
      
      // Keep only recent samples
      if (this.samples.length > this.maxSamples) {
        this.samples.shift();
      }
      
      // Alert on high lag
      if (lag > this.threshold) {
        this.onHighLag(lag);
      }
      
      this.timer = setTimeout(check, this.interval);
    };
    
    // Use setImmediate for initial scheduling
    setImmediate(check);
    console.log('Event loop monitor started');
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    console.log('Event loop monitor stopped');
  }

  getStats() {
    if (this.samples.length === 0) {
      return { min: 0, max: 0, avg: 0, p99: 0 };
    }
    
    const lags = this.samples.map(s => s.lag).sort((a, b) => a - b);
    const sum = lags.reduce((a, b) => a + b, 0);
    
    return {
      min: lags[0],
      max: lags[lags.length - 1],
      avg: sum / lags.length,
      p99: lags[Math.floor(lags.length * 0.99)]
    };
  }

  onHighLag(lag) {
    console.warn(`Event loop lag detected: ${lag.toFixed(2)}ms`);
    // In production: send to monitoring service
    // metrics.gauge('nodejs.eventloop.lag', lag);
  }
}

// Usage example
const monitor = new EventLoopMonitor({
  threshold: 50,
  interval: 100
});

monitor.start();

// Simulate some work
setTimeout(() => {
  // Blocking operation to trigger lag
  const start = Date.now();
  while (Date.now() - start < 200) {
    // Busy wait - simulates blocking
  }
}, 500);

// Print stats and stop after 3 seconds
setTimeout(() => {
  console.log('\nEvent Loop Stats:', monitor.getStats());
  monitor.stop();
}, 3000);
```

**Expected Output:**
```
Event loop monitor started
Event loop lag detected: 198.45ms
Event loop lag detected: 12.34ms

Event Loop Stats: { min: 0.12, max: 198.45, avg: 15.67, p99: 198.45 }
Event loop monitor stopped
```

**Why this step**: Monitoring detects blocking operations and performance degradation before they impact users.

### Step 5: Apply setImmediate vs setTimeout Best Practices

Choose the right scheduler for your use case.

```javascript
// schedulerComparison.js
// When to use setImmediate vs setTimeout vs process.nextTick

const { performance } = require('perf_hooks');

console.log('=== Scheduler Comparison ===\n');

// Test 1: Inside I/O callback, setImmediate is faster
const fs = require('fs');

fs.readFile(__filename, () => {
  const times = { setImmediate: 0, setTimeout: 0 };
  
  const start1 = performance.now();
  setImmediate(() => {
    times.setImmediate = performance.now() - start1;
    
    const start2 = performance.now();
    setTimeout(() => {
      times.setTimeout = performance.now() - start2;
      
      console.log('Inside I/O callback:');
      console.log(`  setImmediate: ${times.setImmediate.toFixed(3)}ms`);
      console.log(`  setTimeout(0): ${times.setTimeout.toFixed(3)}ms`);
      console.log('  Winner: setImmediate (always executes first in I/O)\n');
    }, 0);
  });
});

// Test 2: Outside I/O, order is non-deterministic
let outsideOrder = [];

setTimeout(() => outsideOrder.push('setTimeout'), 0);
setImmediate(() => outsideOrder.push('setImmediate'));

setTimeout(() => {
  console.log('Outside I/O callback:');
  console.log(`  Execution order: ${outsideOrder.join(' -> ')}`);
  console.log('  Note: Order is non-deterministic outside I/O\n');
}, 100);

// Test 3: process.nextTick for synchronous-like async
function maybeAsync(callback) {
  // BAD: Sometimes sync, sometimes async
  // if (cached) callback(null, cached);
  // else fetchData(callback);
  
  // GOOD: Always async with nextTick
  const cached = { data: 'cached' };
  if (cached) {
    process.nextTick(() => callback(null, cached));
  }
}

console.log('process.nextTick use case:');
maybeAsync((err, data) => {
  console.log('  Callback executed asynchronously');
});
console.log('  Synchronous code continues first\n');

// Guidelines summary
setTimeout(() => {
  console.log('=== Scheduler Guidelines ===');
  console.log('');
  console.log('Use setImmediate when:');
  console.log('  - Inside I/O callbacks (guaranteed to run first)');
  console.log('  - Breaking up CPU-intensive work');
  console.log('  - Allowing I/O to proceed between chunks');
  console.log('');
  console.log('Use setTimeout(fn, 0) when:');
  console.log('  - Need minimum delay guarantee');
  console.log('  - Scheduling for next event loop iteration');
  console.log('  - Compatibility with browser code');
  console.log('');
  console.log('Use process.nextTick when:');
  console.log('  - Making sync APIs consistently async');
  console.log('  - Running before any I/O (user event handling)');
  console.log('  - CAUTION: Can starve I/O if overused');
}, 200);
```

**Expected Output:**
```
process.nextTick use case:
  Synchronous code continues first

  Callback executed asynchronously

Inside I/O callback:
  setImmediate: 0.045ms
  setTimeout(0): 1.234ms
  Winner: setImmediate (always executes first in I/O)

Outside I/O callback:
  Execution order: setTimeout -> setImmediate
  Note: Order is non-deterministic outside I/O

=== Scheduler Guidelines ===

Use setImmediate when:
  - Inside I/O callbacks (guaranteed to run first)
  - Breaking up CPU-intensive work
  - Allowing I/O to proceed between chunks

Use setTimeout(fn, 0) when:
  - Need minimum delay guarantee
  - Scheduling for next event loop iteration
  - Compatibility with browser code

Use process.nextTick when:
  - Making sync APIs consistently async
  - Running before any I/O (user event handling)
  - CAUTION: Can starve I/O if overused
```

---

## Examples

### Example 1: HTTP Server with Event Loop Awareness

**Scenario**: Build an HTTP server that handles requests without blocking.

```javascript
// httpServerAsync.js
const http = require('http');
const { setImmediate } = require('timers/promises');

// Simulate database query
async function queryDatabase(id) {
  // Non-blocking I/O simulation
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ id, name: `User ${id}`, timestamp: Date.now() });
    }, 10);
  });
}

// CPU-intensive operation with chunking
async function processLargeDataset(data, chunkSize = 1000) {
  const results = [];
  
  for (let i = 0; i < data.length; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    
    // Process chunk
    for (const item of chunk) {
      results.push(item * 2);
    }
    
    // Yield to event loop - allows other requests to be handled
    await setImmediate();
  }
  
  return results;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  
  if (url.pathname === '/user') {
    // I/O-bound: event loop handles efficiently
    const userId = url.searchParams.get('id') || '1';
    const user = await queryDatabase(userId);
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(user));
    
  } else if (url.pathname === '/process') {
    // CPU-bound: chunked to avoid blocking
    const size = parseInt(url.searchParams.get('size') || '10000');
    const data = Array.from({ length: size }, (_, i) => i);
    
    const results = await processLargeDataset(data);
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      processed: results.length,
      sample: results.slice(0, 5)
    }));
    
  } else {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Event Loop Demo Server');
  }
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
  console.log('Endpoints:');
  console.log('  GET /user?id=1     - I/O-bound query');
  console.log('  GET /process?size=100000 - CPU-bound with chunking');
});
```

**Test Commands:**
```bash
# Test I/O-bound endpoint
curl http://localhost:3000/user?id=42
# {"id":"42","name":"User 42","timestamp":1705150000000}

# Test CPU-bound endpoint (chunked processing)
curl http://localhost:3000/process?size=100000
# {"processed":100000,"sample":[0,2,4,6,8]}
```

**Explanation**: The server uses async/await for I/O and `setImmediate` chunking for CPU work, keeping the event loop responsive to all requests.

### Example 2: Real-time Event Processing Pipeline

**Scenario**: Process streaming events without backpressure issues.

```javascript
// eventPipeline.js
const { EventEmitter } = require('events');
const { setImmediate } = require('timers/promises');

class EventPipeline extends EventEmitter {
  constructor(options = {}) {
    super();
    this.queue = [];
    this.processing = false;
    this.batchSize = options.batchSize || 100;
    this.maxQueueSize = options.maxQueueSize || 10000;
  }

  // Non-blocking event ingestion
  ingest(event) {
    if (this.queue.length >= this.maxQueueSize) {
      this.emit('backpressure', { queueSize: this.queue.length });
      return false;
    }
    
    this.queue.push({
      ...event,
      ingestedAt: Date.now()
    });
    
    // Start processing if not already running
    if (!this.processing) {
      this.processQueue();
    }
    
    return true;
  }

  async processQueue() {
    this.processing = true;
    
    while (this.queue.length > 0) {
      // Process a batch
      const batch = this.queue.splice(0, this.batchSize);
      
      for (const event of batch) {
        try {
          await this.processEvent(event);
        } catch (error) {
          this.emit('error', { event, error });
        }
      }
      
      // Yield to event loop after each batch
      // This allows new events to be ingested
      await setImmediate();
      
      this.emit('progress', {
        processed: batch.length,
        remaining: this.queue.length
      });
    }
    
    this.processing = false;
    this.emit('idle');
  }

  async processEvent(event) {
    // Simulate processing time
    await new Promise(r => setTimeout(r, 1));
    
    this.emit('processed', {
      id: event.id,
      latency: Date.now() - event.ingestedAt
    });
  }
}

// Usage
const pipeline = new EventPipeline({
  batchSize: 50,
  maxQueueSize: 5000
});

pipeline.on('processed', ({ id, latency }) => {
  if (id % 100 === 0) {
    console.log(`Event ${id} processed in ${latency}ms`);
  }
});

pipeline.on('backpressure', ({ queueSize }) => {
  console.warn(`Backpressure! Queue size: ${queueSize}`);
});

pipeline.on('idle', () => {
  console.log('Pipeline idle - all events processed');
});

// Simulate event stream
console.log('Starting event stream simulation...\n');

for (let i = 0; i < 500; i++) {
  pipeline.ingest({ id: i, data: `Event data ${i}` });
}

console.log(`Ingested 500 events, queue size: ${pipeline.queue.length}`);
```

**Expected Output:**
```
Starting event stream simulation...

Ingested 500 events, queue size: 500
Event 0 processed in 52ms
Event 100 processed in 156ms
Event 200 processed in 261ms
Event 300 processed in 365ms
Event 400 processed in 470ms
Pipeline idle - all events processed
```

**Production Considerations:**
- Use worker threads for CPU-intensive event processing
- Implement dead letter queue for failed events
- Add metrics for queue depth and processing latency
- Consider Redis or message queue for distributed processing

---

## Edge Cases

### Case 1: Microtask Starvation

**Scenario**: Recursive microtasks prevent I/O from executing.

**Symptoms:**
- HTTP requests timeout
- Timers never fire
- Application appears frozen despite CPU activity

**Handling Strategy:**
```javascript
// BAD: Infinite microtask loop
function badRecursive() {
  process.nextTick(() => {
    // This prevents any I/O from ever executing
    badRecursive();
  });
}

// GOOD: Use setImmediate for recursive scheduling
function goodRecursive(count = 0) {
  if (count >= 1000) return;
  
  setImmediate(() => {
    // Allows I/O between iterations
    goodRecursive(count + 1);
  });
}

// BETTER: Batch with periodic yielding
async function batchRecursive(items) {
  const { setImmediate } = require('timers/promises');
  
  for (let i = 0; i < items.length; i++) {
    processItem(items[i]);
    
    // Yield every 100 items
    if (i % 100 === 0) {
      await setImmediate();
    }
  }
}
```

**Prevention:**
- Never use recursive `process.nextTick` or `Promise.resolve()`
- Use `setImmediate` for work that should yield to I/O
- Implement batch processing with explicit yields

### Case 2: Timer Drift in Long-Running Loops

**Scenario**: `setInterval` callbacks drift over time due to execution duration.

**Symptoms:**
- Scheduled tasks run later than expected
- Cumulative timing errors in periodic operations

**Handling Strategy:**
```javascript
// BAD: Simple setInterval drifts
let driftingCount = 0;
setInterval(() => {
  driftingCount++;
  // If this takes 10ms, next callback is 10ms late
  heavyOperation();
}, 1000);

// GOOD: Self-correcting timer
function createAccurateInterval(callback, interval) {
  let expected = Date.now() + interval;
  
  function step() {
    const drift = Date.now() - expected;
    
    callback();
    
    expected += interval;
    
    // Adjust next timeout to compensate for drift
    const nextDelay = Math.max(0, interval - drift);
    setTimeout(step, nextDelay);
  }
  
  setTimeout(step, interval);
}

// Usage
createAccurateInterval(() => {
  console.log(`Tick at ${Date.now()}`);
}, 1000);
```

---

## Troubleshooting

### Issue 1: Application Freezes Under Load

**Symptom:**
```
HTTP requests timeout
Event loop lag > 1000ms
CPU at 100%
```

**Possible Causes:**
1. Synchronous blocking operation in request handler
2. Unbounded recursive microtasks
3. Large JSON parsing/serialization

**Solution:**
```javascript
// Profile the event loop
const { monitorEventLoopDelay } = require('perf_hooks');

const histogram = monitorEventLoopDelay({ resolution: 20 });
histogram.enable();

setInterval(() => {
  console.log({
    min: histogram.min / 1e6,
    max: histogram.max / 1e6,
    mean: histogram.mean / 1e6,
    percentile99: histogram.percentile(99) / 1e6
  });
  histogram.reset();
}, 5000);
```

**Verification**: Event loop delay should stay under 100ms for responsive applications.

### Issue 2: Memory Leak from Uncleared Timers

**Symptom:**
```
Memory usage grows over time
Node process eventually crashes with OOM
```

**Possible Causes:**
1. `setInterval` without `clearInterval`
2. `setTimeout` references kept in closures
3. Event listeners not removed

**Solution:**
```javascript
// Track and clean up timers
class TimerManager {
  constructor() {
    this.timers = new Set();
  }

  setTimeout(callback, delay) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      callback();
    }, delay);
    this.timers.add(timer);
    return timer;
  }

  clearAll() {
    for (const timer of this.timers) {
      clearTimeout(timer);
    }
    this.timers.clear();
  }
}

// Usage
const timers = new TimerManager();
timers.setTimeout(() => console.log('Done'), 1000);

// Cleanup on shutdown
process.on('SIGTERM', () => {
  timers.clearAll();
  process.exit(0);
});
```

### Issue 3: Inconsistent Callback Order

**Symptom:**
```
Tests pass sometimes, fail other times
Race conditions in async code
```

**Possible Causes:**
1. Relying on `setTimeout(fn, 0)` vs `setImmediate` order outside I/O
2. Assuming microtask order between different schedulers

**Solution:**
```javascript
// Use explicit ordering with async/await
async function orderedExecution() {
  await step1();
  await step2();
  await step3();
}

// Or use Promise.all for parallel with guaranteed completion
const [result1, result2] = await Promise.all([
  asyncOperation1(),
  asyncOperation2()
]);
```

---

## Best Practices

### 1. Always Yield in Long-Running Loops

**Why**: Prevents blocking I/O and maintains responsiveness.

**How**:
```javascript
// GOOD: Yield with setImmediate
const { setImmediate } = require('timers/promises');

async function processLargeArray(items) {
  const results = [];
  
  for (let i = 0; i < items.length; i++) {
    results.push(transform(items[i]));
    
    // Yield every 1000 items
    if (i % 1000 === 0) {
      await setImmediate();
    }
  }
  
  return results;
}
```

**Anti-pattern to avoid**:
```javascript
// BAD: Blocking loop
function processLargeArray(items) {
  return items.map(transform); // Blocks for entire duration
}
```

**Production Impact**: Keeps HTTP response times consistent even during heavy processing.

### 2. Use Worker Threads for CPU-Intensive Operations

**Why**: Offloads work from main event loop thread.

**How**:
```javascript
// worker.js
const { parentPort, workerData } = require('worker_threads');

const result = heavyComputation(workerData);
parentPort.postMessage(result);

// main.js
const { Worker } = require('worker_threads');

async function runInWorker(data) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./worker.js', { workerData: data });
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}
```

**Anti-pattern to avoid**:
```javascript
// BAD: Heavy computation on main thread
app.get('/compute', (req, res) => {
  const result = heavyComputation(req.query.input);
  res.json(result);
});
```

### 3. Monitor Event Loop Lag in Production

**Why**: Detects performance degradation before it impacts users.

**How**:
```javascript
const { monitorEventLoopDelay } = require('perf_hooks');

const h = monitorEventLoopDelay({ resolution: 20 });
h.enable();

// Export metrics every 10 seconds
setInterval(() => {
  // Send to your metrics service (Prometheus, Datadog, etc.)
  metrics.gauge('nodejs.eventloop.delay.p99', h.percentile(99) / 1e6);
  metrics.gauge('nodejs.eventloop.delay.max', h.max / 1e6);
  h.reset();
}, 10000);
```

**Production Impact**: Early warning of blocking operations before they cause outages.

---

## Success Criteria

**Functional Requirements:**
- [ ] Event loop phases are correctly understood and documented
- [ ] Microtask vs macrotask priority is implemented correctly
- [ ] CPU-intensive operations use chunking or worker threads
- [ ] Event loop monitoring is in place for production

**Non-Functional Requirements:**
- [ ] Performance: Event loop lag < 100ms under normal load
- [ ] Performance: Event loop lag < 500ms under peak load
- [ ] Reliability: No microtask starvation patterns
- [ ] Reliability: All timers are properly cleaned up

**Code Quality:**
- [ ] No synchronous blocking operations in request handlers
- [ ] Worker threads used for operations > 100ms
- [ ] Event loop monitoring integrated with observability stack

**Validation Commands:**
```bash
# Check for blocking operations
node --prof your-app.js
node --prof-process isolate-*.log > profile.txt

# Monitor event loop in real-time
node -e "
const { monitorEventLoopDelay } = require('perf_hooks');
const h = monitorEventLoopDelay();
h.enable();
setInterval(() => {
  console.log('Max lag:', (h.max / 1e6).toFixed(2), 'ms');
  h.reset();
}, 1000);
"
```

---

## References

### Official Documentation
- [Node.js Event Loop Documentation](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
- [Node.js Performance Hooks](https://nodejs.org/api/perf_hooks.html)

### Additional Reading
- [libuv Design Overview](https://docs.libuv.org/en/v1.x/design.html)
- [Don't Block the Event Loop](https://nodejs.org/en/docs/guides/dont-block-the-event-loop)

### Related Skills
- [nodejs-performance-tuning](../nodejs-performance-tuning/SKILL.md)
- [bun-optimization](../bun-optimization/SKILL.md)
- [websocket-production-patterns](../websocket-production-patterns/SKILL.md)
