---
name: background-jobs-bullmq
description: Implement background job processing with BullMQ for Node.js applications. Covers queues, workers, job scheduling, retries, and monitoring. Use when processing tasks asynchronously outside the request-response cycle.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Redis 6+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: backend
  runtime: nodejs
  platform: multi
  tags: [bullmq, queues, jobs, background-tasks, redis, workers]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# Background Jobs with BullMQ

## When to use this skill

Use this skill when you need to process tasks asynchronously outside the HTTP request-response cycle.

**Primary Use Cases:**
- Email sending and notifications
- Image/video processing
- Report generation
- Data imports/exports
- Webhook delivery
- Scheduled tasks (cron-like)

**Trigger Keywords:**
BullMQ, background jobs, job queue, async processing, worker threads, Redis queue, scheduled jobs, delayed jobs, job retries

**When NOT to use:**
- For simple async operations (use Promise)
- For real-time communication (use WebSockets)
- When Redis is not available

---

## Prerequisites

### Required Packages
```bash
npm install bullmq ioredis
npm install --save-dev @types/node
```

### Environment Requirements
- **Redis**: Version 6.0 or higher
- **Node.js**: Version 18 or higher

---

## Instructions

### Step 1: Configure Redis Connection

```typescript
// lib/redis.ts
import { Redis } from 'ioredis';

export const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null, // Required for BullMQ
});

export const createRedisConnection = () => new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
});
```

### Step 2: Define Queue and Job Types

```typescript
// jobs/email.queue.ts
import { Queue, Worker, Job } from 'bullmq';
import { connection } from '../lib/redis';

// Define job data types
interface SendEmailJob {
  to: string;
  subject: string;
  body: string;
  templateId?: string;
}

interface WelcomeEmailJob {
  userId: string;
  email: string;
  name: string;
}

type EmailJobData = SendEmailJob | WelcomeEmailJob;

// Create queue
export const emailQueue = new Queue<EmailJobData>('email', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 100, // Keep last 100 completed
    removeOnFail: 1000,    // Keep last 1000 failed
  },
});

// Add job helper
export async function sendEmail(data: SendEmailJob) {
  return emailQueue.add('send', data, {
    priority: 1, // Lower = higher priority
  });
}

export async function sendWelcomeEmail(data: WelcomeEmailJob) {
  return emailQueue.add('welcome', data, {
    delay: 5000, // Send after 5 seconds
  });
}
```

### Step 3: Create Worker

```typescript
// workers/email.worker.ts
import { Worker, Job } from 'bullmq';
import { createRedisConnection } from '../lib/redis';

const worker = new Worker(
  'email',
  async (job: Job) => {
    console.log(`Processing job ${job.id} of type ${job.name}`);
    
    switch (job.name) {
      case 'send':
        await processSendEmail(job.data);
        break;
      case 'welcome':
        await processWelcomeEmail(job.data);
        break;
      default:
        throw new Error(`Unknown job type: ${job.name}`);
    }
    
    return { success: true, processedAt: new Date() };
  },
  {
    connection: createRedisConnection(),
    concurrency: 5, // Process 5 jobs simultaneously
    limiter: {
      max: 100,      // Max 100 jobs
      duration: 60000, // Per minute
    },
  }
);

// Event handlers
worker.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed:`, result);
});

worker.on('failed', (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

worker.on('error', (error) => {
  console.error('Worker error:', error);
});

async function processSendEmail(data: { to: string; subject: string; body: string }) {
  // Implement email sending logic
  console.log(`Sending email to ${data.to}: ${data.subject}`);
  // await emailService.send(data);
}

async function processWelcomeEmail(data: { userId: string; email: string; name: string }) {
  console.log(`Sending welcome email to ${data.name} (${data.email})`);
  // await emailService.sendTemplate('welcome', data);
}

export { worker };
```

### Step 4: Scheduled/Recurring Jobs

```typescript
// jobs/scheduled.queue.ts
import { Queue } from 'bullmq';
import { connection } from '../lib/redis';

export const scheduledQueue = new Queue('scheduled', { connection });

// Add recurring job (runs every day at 9 AM)
await scheduledQueue.add(
  'daily-report',
  { reportType: 'daily' },
  {
    repeat: {
      pattern: '0 9 * * *', // Cron expression
      tz: 'America/New_York',
    },
  }
);

// Add job that runs every 5 minutes
await scheduledQueue.add(
  'sync-data',
  {},
  {
    repeat: {
      every: 5 * 60 * 1000, // 5 minutes in ms
    },
  }
);

// Remove repeatable job
const repeatableJobs = await scheduledQueue.getRepeatableJobs();
for (const job of repeatableJobs) {
  if (job.name === 'daily-report') {
    await scheduledQueue.removeRepeatableByKey(job.key);
  }
}
```

### Step 5: Job Events and Flow Control

```typescript
// jobs/flow.ts
import { FlowProducer, Queue } from 'bullmq';
import { connection } from '../lib/redis';

const flowProducer = new FlowProducer({ connection });

// Create job dependencies
await flowProducer.add({
  name: 'send-invoice',
  queueName: 'email',
  data: { invoiceId: '123' },
  children: [
    {
      name: 'generate-pdf',
      queueName: 'documents',
      data: { invoiceId: '123' },
    },
    {
      name: 'calculate-tax',
      queueName: 'accounting',
      data: { invoiceId: '123' },
    },
  ],
});
```

---

## Examples

### Example 1: Image Processing Pipeline

```typescript
// jobs/image.queue.ts
import { Queue, Worker } from 'bullmq';
import { connection, createRedisConnection } from '../lib/redis';

interface ImageJob {
  imageUrl: string;
  userId: string;
  operations: ('resize' | 'compress' | 'watermark')[];
}

export const imageQueue = new Queue<ImageJob>('images', { connection });

const imageWorker = new Worker<ImageJob>(
  'images',
  async (job) => {
    const { imageUrl, operations } = job.data;
    let result = imageUrl;
    
    for (const op of operations) {
      await job.updateProgress((operations.indexOf(op) / operations.length) * 100);
      
      switch (op) {
        case 'resize':
          result = await resizeImage(result);
          break;
        case 'compress':
          result = await compressImage(result);
          break;
        case 'watermark':
          result = await addWatermark(result);
          break;
      }
    }
    
    return { processedUrl: result };
  },
  { connection: createRedisConnection(), concurrency: 2 }
);

// Usage
await imageQueue.add('process', {
  imageUrl: 'https://example.com/image.jpg',
  userId: 'user-123',
  operations: ['resize', 'compress', 'watermark'],
});
```

### Example 2: Webhook Delivery with Retries

```typescript
// jobs/webhook.queue.ts
import { Queue, Worker } from 'bullmq';

interface WebhookJob {
  url: string;
  payload: Record<string, unknown>;
  eventType: string;
}

export const webhookQueue = new Queue<WebhookJob>('webhooks', {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 10000, // Start with 10s, then 20s, 40s, 80s, 160s
    },
  },
});

const webhookWorker = new Worker<WebhookJob>(
  'webhooks',
  async (job) => {
    const { url, payload, eventType } = job.data;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Event-Type': eventType,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000), // 30s timeout
    });
    
    if (!response.ok) {
      throw new Error(`Webhook failed: ${response.status}`);
    }
    
    return { status: response.status };
  },
  { connection: createRedisConnection() }
);
```

---

## Best Practices

### 1. Graceful Shutdown
```typescript
process.on('SIGTERM', async () => {
  await worker.close();
  await queue.close();
  process.exit(0);
});
```

### 2. Idempotent Jobs
```typescript
// Use jobId to prevent duplicates
await queue.add('process', data, {
  jobId: `order-${orderId}`, // Same ID = same job
});
```

### 3. Monitor Queue Health
```typescript
const counts = await queue.getJobCounts();
console.log('Queue status:', counts);
// { waiting: 10, active: 5, completed: 100, failed: 2 }
```

---

## Success Criteria

- [ ] Queues created with appropriate options
- [ ] Workers process jobs with error handling
- [ ] Retry logic configured
- [ ] Graceful shutdown implemented
- [ ] Job monitoring in place

---

## References

- [BullMQ Documentation](https://docs.bullmq.io/)
- [BullMQ GitHub](https://github.com/taskforcesh/bullmq)
