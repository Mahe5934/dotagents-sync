---
name: aws-lambda-deployment
description: Deploy serverless functions to AWS Lambda with API Gateway integration. Covers function configuration, environment variables, layers, and deployment automation. Use when building serverless APIs or event-driven applications on AWS.
---

# Extended: Serverless Function Limits and Optimization

This skill extends [aws-lambda-deployment](../aws-lambda-deployment/SKILL.md) with cold start optimization and execution time management.

## Cold Start Optimization

### Understanding Cold Starts

Cold starts occur when Lambda creates new execution environments:
- First invocation after deployment
- Scaling up under load  
- After ~15 minutes of inactivity

#### Measuring Cold Starts

```typescript
export const handler = async (event: APIGatewayEvent) => {
  const start = Date.now();
  
  // Your code
  
  return {
    statusCode: 200,
    headers: {
      'X-Cold-Start': process.env.AWS_LAMBDA_INIT ? 'false' : 'true',
      'X-Execution-Time': `${Date.now() - start}ms`
    },
    body: JSON.stringify({ success: true })
  };
};

// Track in init
const isWarmStart = !!global.__lambdaWarm;
global.__lambdaWarm = true;
```

### Reducing Cold Start Time

#### 1. Minimize Bundle Size

```typescript
// esbuild.config.js
import { build } from 'esbuild';

await build({
  entryPoints: ['src/handler.ts'],
  bundle: true,
  platform: 'node',
  target: 'node20',
  outfile: 'dist/handler.js',
  minify: true,
  // Tree shake unused code
  treeShaking: true,
  // External aws-sdk (provided by Lambda)
  external: ['@aws-sdk/*'],
  // Analyze bundle
  metafile: true,
  analyze: true
});
```

#### 2. Lazy Load Dependencies

```typescript
// BAD: Load everything at init
import { S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import sharp from 'sharp';

// GOOD: Lazy load on demand
let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3Client) {
    const { S3Client } = require('@aws-sdk/client-s3');
    s3Client = new S3Client({});
  }
  return s3Client;
}

export const handler = async (event: S3Event) => {
  // Only load S3 client when actually needed
  if (event.Records[0].eventSource === 'aws:s3') {
    const client = getS3Client();
    // ...
  }
};
```

#### 3. Provisioned Concurrency

```yaml
# serverless.yml
functions:
  api:
    handler: src/handler.handler
    provisionedConcurrency: 5  # Keep 5 instances warm
    events:
      - http:
          path: /api
          method: any

# Or use Application Auto Scaling
resources:
  Resources:
    ApiLambdaProvisionedConcurrencyAutoScaling:
      Type: AWS::ApplicationAutoScaling::ScalableTarget
      Properties:
        MaxCapacity: 100
        MinCapacity: 5
        ResourceId: !Sub function:${ApiLambdaFunction}:${ApiLambdaFunction.Version}
        ScalableDimension: lambda:function:ProvisionedConcurrency
        ServiceNamespace: lambda
```

## Execution Time Optimization

### Timeout Configuration

```yaml
# Match timeout to use case
functions:
  # Fast API responses
  api:
    handler: src/api.handler
    timeout: 10  # seconds
    memorySize: 512

  # Background processing
  processor:
    handler: src/processor.handler
    timeout: 300  # 5 minutes
    memorySize: 1024

  # Long-running jobs (use Step Functions instead)
  longJob:
    handler: src/long-job.handler
    timeout: 900  # 15 minutes max
    memorySize: 3008
```

### Memory vs CPU Tradeoff

```typescript
// Lambda CPU scales linearly with memory
// 1769 MB = 1 vCPU

// For CPU-intensive work, increase memory
// For I/O-bound work, lower memory is fine

// Test and benchmark:
const testConfigs = [256, 512, 1024, 1769, 3008];
// Measure execution time and cost for each
```

### Avoiding Timeouts

```typescript
// Track remaining time
export const handler = async (event: SQSEvent, context: Context) => {
  for (const record of event.Records) {
    // Check remaining time before processing each item
    const remainingTime = context.getRemainingTimeInMillis();
    
    if (remainingTime < 5000) { // 5 seconds buffer
      // Return unprocessed items to queue
      console.log('Running low on time, stopping early');
      throw new Error('Timeout approaching');
    }
    
    await processRecord(record);
  }
};
```

### Warm-Up Strategies

```typescript
// CloudWatch Events scheduled warm-up
// serverless.yml
functions:
  api:
    handler: src/handler.handler
    events:
      - http: GET /api
      - schedule:
          rate: rate(5 minutes)
          input:
            source: 'warmup'

// handler.ts
export const handler = async (event: any) => {
  // Detect warm-up call
  if (event.source === 'warmup') {
    console.log('Warm-up call, returning early');
    return { statusCode: 200, body: 'Warmed up' };
  }
  
  // Normal processing
  return processEvent(event);
};
```

## Cost Optimization

```typescript
// Calculate cost per request
const calculateCost = (
  durationMs: number, 
  memoryMB: number
): number => {
  const gbSeconds = (memoryMB / 1024) * (durationMs / 1000);
  const pricePerGbSecond = 0.0000166667; // USD
  const requestPrice = 0.0000002; // USD per request
  
  return gbSeconds * pricePerGbSecond + requestPrice;
};

// Example: 200ms at 512MB
// = (0.5 * 0.2) * 0.0000166667 + 0.0000002
// = $0.0000018667 per request
// = ~$1.87 per million requests
```

## Best Practices Summary

- [ ] Bundle size under 50MB (ideally <5MB)
- [ ] Cold start under 500ms for API functions
- [ ] Use Provisioned Concurrency for consistent latency
- [ ] Lazy load heavy dependencies
- [ ] Set appropriate timeouts per function
- [ ] Monitor with X-Ray tracing
- [ ] Use Power Tuning tool for optimal memory

## References

- [AWS Lambda Power Tuning](https://github.com/alexcasalboni/aws-lambda-power-tuning)
- [Lambda Performance Optimization](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)
