---
name: aws-ecs-deployment
description: Deploy containerized applications to AWS ECS with Fargate or EC2 launch types. Covers task definitions, services, load balancing, and auto-scaling. Use when deploying Docker containers to AWS without managing Kubernetes infrastructure.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires AWS CLI, Docker.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: aws
  category: infrastructure
  runtime: multi
  platform: aws
  tags: [aws, ecs, fargate, containers, docker, deployment, load-balancer]
allowed-tools: Bash(aws:*) Bash(docker:*) Read Write
---

# AWS ECS Deployment

## When to use this skill

Use this skill when deploying containerized applications to AWS ECS.

**Primary Use Cases:**
- Deploying Docker containers without Kubernetes
- Using Fargate for serverless containers
- Setting up load-balanced services
- Implementing blue-green deployments
- Auto-scaling based on metrics

**Trigger Keywords:**
ECS, Fargate, task definition, ECS service, container deployment, AWS containers, ECR, Application Load Balancer, ECS cluster

**Applicable Situations:**
- **Microservices**: Multiple containerized services
- **APIs**: Scalable container-based APIs
- **Workers**: Background job processors
- **Web Apps**: Container-based web applications

**Related Skills:**
- `docker-multi-stage-builds` - Container optimization
- `aws-lambda-deployment` - Serverless functions

**When NOT to use:**
- Simple static sites (use S3/CloudFront)
- When Kubernetes is required
- For Lambda-compatible workloads

---

## Prerequisites

### Required Tools

```bash
# AWS CLI configured
aws --version
aws configure

# Docker
docker --version
```

### AWS Resources
- IAM roles for ECS tasks and execution
- VPC with subnets
- ECR repository for container images

---

## Instructions

### Step 1: Create ECR Repository and Push Image

```bash
# Create ECR repository
aws ecr create-repository \
  --repository-name my-app \
  --region us-east-1

# Get login token
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  123456789012.dkr.ecr.us-east-1.amazonaws.com

# Build and push
docker build -t my-app:latest .
docker tag my-app:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/my-app:latest
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/my-app:latest
```

### Step 2: Create Task Definition

```json
{
  "family": "my-app",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::123456789012:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::123456789012:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "app",
      "image": "123456789012.dkr.ecr.us-east-1.amazonaws.com/my-app:latest",
      "essential": true,
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        { "name": "NODE_ENV", "value": "production" }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:123456789012:secret:my-app/db-url"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/my-app",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "healthCheck": {
        "command": ["CMD-SHELL", "curl -f http://localhost:3000/health || exit 1"],
        "interval": 30,
        "timeout": 5,
        "retries": 3,
        "startPeriod": 60
      }
    }
  ]
}
```

**Register task definition:**
```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

### Step 3: Create ECS Cluster

```bash
# Create Fargate cluster
aws ecs create-cluster \
  --cluster-name my-cluster \
  --capacity-providers FARGATE FARGATE_SPOT \
  --default-capacity-provider-strategy \
    capacityProvider=FARGATE,weight=1 \
    capacityProvider=FARGATE_SPOT,weight=4
```

### Step 4: Create Application Load Balancer

```bash
# Create ALB
aws elbv2 create-load-balancer \
  --name my-app-alb \
  --subnets subnet-xxx subnet-yyy \
  --security-groups sg-xxx \
  --scheme internet-facing \
  --type application

# Create target group
aws elbv2 create-target-group \
  --name my-app-tg \
  --protocol HTTP \
  --port 3000 \
  --vpc-id vpc-xxx \
  --target-type ip \
  --health-check-path /health

# Create listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTPS \
  --port 443 \
  --certificates CertificateArn=arn:aws:acm:... \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

### Step 5: Create ECS Service

```bash
aws ecs create-service \
  --cluster my-cluster \
  --service-name my-app-service \
  --task-definition my-app:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=app,containerPort=3000" \
  --deployment-configuration "minimumHealthyPercent=100,maximumPercent=200" \
  --health-check-grace-period-seconds 60
```

### Step 6: Configure Auto Scaling

```bash
# Register scalable target
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --resource-id service/my-cluster/my-app-service \
  --scalable-dimension ecs:service:DesiredCount \
  --min-capacity 2 \
  --max-capacity 10

# Create scaling policy
aws application-autoscaling put-scaling-policy \
  --service-namespace ecs \
  --resource-id service/my-cluster/my-app-service \
  --scalable-dimension ecs:service:DesiredCount \
  --policy-name cpu-scaling \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration '{
    "TargetValue": 70.0,
    "PredefinedMetricSpecification": {
      "PredefinedMetricType": "ECSServiceAverageCPUUtilization"
    },
    "ScaleOutCooldown": 60,
    "ScaleInCooldown": 300
  }'
```

---

## Examples

### Example 1: Terraform ECS Configuration

```hcl
# ecs.tf
resource "aws_ecs_cluster" "main" {
  name = "my-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "app" {
  family                   = "my-app"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = 256
  memory                   = 512
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "app"
      image     = "${aws_ecr_repository.app.repository_url}:latest"
      essential = true
      portMappings = [{
        containerPort = 3000
        protocol      = "tcp"
      }]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = aws_cloudwatch_log_group.app.name
          awslogs-region        = var.region
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "app" {
  name            = "my-app-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.app.arn
  desired_count   = 2
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = var.private_subnet_ids
    security_groups  = [aws_security_group.app.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.app.arn
    container_name   = "app"
    container_port   = 3000
  }
}
```

### Example 2: Blue-Green Deployment

```json
{
  "version": 0.0,
  "Resources": [{
    "TargetService": {
      "Type": "AWS::ECS::Service",
      "Properties": {
        "TaskDefinition": "<TASK_DEFINITION>",
        "LoadBalancerInfo": {
          "ContainerName": "app",
          "ContainerPort": 3000
        },
        "PlatformVersion": "LATEST"
      }
    }
  }]
}
```

---

## Edge Cases

### Case 1: Container Health Check Failures

**Handling:**
- Increase `startPeriod` for slow-starting containers
- Verify health check endpoint returns 200
- Check container logs for startup errors

### Case 2: Task Fails to Start

**Handling:**
```bash
# Check stopped tasks
aws ecs describe-tasks \
  --cluster my-cluster \
  --tasks $(aws ecs list-tasks --cluster my-cluster --desired-status STOPPED --query 'taskArns[0]' --output text)
```

---

## Troubleshooting

### Issue 1: Service Not Reaching Steady State

**Cause**: Health check failures or insufficient resources

**Solution:** Check task logs and adjust health check settings:
```bash
aws logs get-log-events \
  --log-group-name /ecs/my-app \
  --log-stream-name ecs/app/xxx
```

### Issue 2: Container Can't Pull Image

**Cause**: Missing ECR permissions

**Solution:** Ensure execution role has `ecr:GetAuthorizationToken` and `ecr:BatchGetImage` permissions.

### Issue 3: Service Running But ALB Returns 502

**Cause**: Security group blocking traffic

**Solution:** Ensure ECS security group allows inbound from ALB security group on container port.

---

## Best Practices

### 1. Use Secrets Manager for Sensitive Data

```json
"secrets": [
  {
    "name": "DB_PASSWORD",
    "valueFrom": "arn:aws:secretsmanager:region:account:secret:name"
  }
]
```

### 2. Enable Container Insights

```bash
aws ecs update-cluster-settings \
  --cluster my-cluster \
  --settings name=containerInsights,value=enabled
```

### 3. Use Fargate Spot for Cost Savings

Configure capacity providers to use Fargate Spot for non-critical workloads.

---

## Success Criteria

- [ ] Container image pushed to ECR
- [ ] Task definition registered
- [ ] ECS cluster created
- [ ] Service running with desired count
- [ ] Load balancer health checks passing
- [ ] Auto scaling configured
- [ ] Logs flowing to CloudWatch

---

## References

### Official Documentation
- [Amazon ECS Documentation](https://docs.aws.amazon.com/ecs/)
- [ECS Task Definitions](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definitions.html)
- [ECS Service Auto Scaling](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html)

### Related Skills
- [docker-multi-stage-builds](../docker-multi-stage-builds/SKILL.md)
- [aws-lambda-deployment](../aws-lambda-deployment/SKILL.md)
