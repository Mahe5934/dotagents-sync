---
name: aws-lambda-deployment
description: Deploy serverless functions to AWS Lambda with API Gateway integration. Covers function configuration, environment variables, layers, and deployment automation. Use when building serverless APIs or event-driven applications on AWS.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires AWS CLI, SAM CLI, and AWS account.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: aws
  category: infrastructure
  runtime: nodejs
  platform: aws
  tags: [aws, lambda, serverless, api-gateway, sam, deployment]
allowed-tools: Bash(aws:*) Bash(sam:*) Bash(npm:*) Read Write
---

# AWS Lambda Deployment

## When to use this skill

Use when deploying serverless functions to AWS Lambda.

**Primary Use Cases:**
- Building serverless APIs with API Gateway
- Event-driven processing (S3, SQS, SNS triggers)
- Scheduled tasks with CloudWatch Events
- Microservices without server management
- Cost-effective variable workloads

**Trigger Keywords:**
AWS Lambda, Lambda function, SAM, serverless AWS, API Gateway, Lambda deployment

**Related Skills:**
- `aws-ecs-deployment` - Container-based deployment
- `github-actions-workflows` - CI/CD for Lambda

## Prerequisites

### Required Tools
- **AWS CLI** (2.0.0+)
- **AWS SAM CLI** (1.80.0+)
- **Node.js** (18.x or 20.x)

```bash
aws --version
sam --version
aws configure
```

## Instructions

### Step 1: Initialize SAM Project

```bash
sam init --runtime nodejs20.x --name my-lambda-api
cd my-lambda-api
```

### Step 2: Create SAM Template

```yaml
# template.yaml
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31
Description: My Lambda API

Globals:
  Function:
    Timeout: 30
    MemorySize: 256
    Runtime: nodejs20.x
    Environment:
      Variables:
        NODE_ENV: production

Resources:
  ApiFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: src/
      Handler: index.handler
      Architectures:
        - arm64
      Events:
        Api:
          Type: Api
          Properties:
            Path: /{proxy+}
            Method: ANY
      Environment:
        Variables:
          DATABASE_URL: !Ref DatabaseUrl

Parameters:
  DatabaseUrl:
    Type: String
    NoEcho: true

Outputs:
  ApiUrl:
    Description: API Gateway URL
    Value: !Sub "https://${ServerlessRestApi}.execute-api.${AWS::Region}.amazonaws.com/Prod/"
```

### Step 3: Create Lambda Handler

```typescript
// src/index.ts
import { APIGatewayProxyHandler } from 'aws-lambda';

export const handler: APIGatewayProxyHandler = async (event) => {
  const path = event.path;
  const method = event.httpMethod;
  
  if (path === '/health' && method === 'GET') {
    return {
      statusCode: 200,
      body: JSON.stringify({ status: 'healthy' }),
    };
  }
  
  if (path === '/users' && method === 'GET') {
    return {
      statusCode: 200,
      body: JSON.stringify({ users: [] }),
    };
  }
  
  return {
    statusCode: 404,
    body: JSON.stringify({ error: 'Not Found' }),
  };
};
```

### Step 4: Build and Deploy

```bash
# Build
sam build

# Deploy (guided first time)
sam deploy --guided

# Subsequent deploys
sam deploy

# Deploy with parameters
sam deploy --parameter-overrides DatabaseUrl=postgres://...
```

**Expected Output:**
```
Successfully created/updated stack - my-lambda-api
Outputs:
ApiUrl: https://abc123.execute-api.us-east-1.amazonaws.com/Prod/
```

### Step 5: Test and Monitor

```bash
# Invoke locally
sam local invoke ApiFunction --event events/api-event.json

# Start local API
sam local start-api

# View logs
sam logs -n ApiFunction --tail
```

## Examples

### Example 1: API with Multiple Routes

```yaml
Resources:
  GetUsersFunction:
    Type: AWS::Serverless::Function
    Properties:
      Handler: handlers/users.getAll
      Events:
        GetUsers:
          Type: Api
          Properties:
            Path: /users
            Method: GET

  CreateUserFunction:
    Type: AWS::Serverless::Function
    Properties:
      Handler: handlers/users.create
      Events:
        CreateUser:
          Type: Api
          Properties:
            Path: /users
            Method: POST
```

### Example 2: S3 Trigger

```yaml
Resources:
  ProcessImageFunction:
    Type: AWS::Serverless::Function
    Properties:
      Handler: handlers/image.process
      Events:
        S3Upload:
          Type: S3
          Properties:
            Bucket: !Ref ImageBucket
            Events: s3:ObjectCreated:*
```

## Edge Cases

### Case 1: Cold Start Latency
**Handling**: Use Provisioned Concurrency for critical paths.

### Case 2: 15-minute Timeout
**Handling**: Use Step Functions for long-running workflows.

## Troubleshooting

### Issue: Timeout error
**Solution**: Increase timeout in template, check external calls.

### Issue: Memory exceeded
**Solution**: Increase MemorySize (128MB to 10240MB).

## Best Practices

1. **Use ARM64** - Better price/performance
2. **Minimize package size** - Faster cold starts
3. **Use Layers** - Share dependencies across functions
4. **Enable X-Ray** - Distributed tracing

## Success Criteria

- [ ] Function deploys successfully
- [ ] API Gateway routes correctly
- [ ] Environment variables accessible
- [ ] Cold start under 1 second

## References

- [AWS Lambda Docs](https://docs.aws.amazon.com/lambda/)
- [AWS SAM](https://docs.aws.amazon.com/serverless-application-model/)
- [Lambda Best Practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)
