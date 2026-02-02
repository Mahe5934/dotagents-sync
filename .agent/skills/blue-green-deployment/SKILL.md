---
name: blue-green-deployment
description: Implement blue-green deployment strategies for zero-downtime releases. Covers traffic switching, rollback procedures, and validation patterns. Use when deploying critical applications requiring instant rollback capability.
license: Apache-2.0
compatibility: Designed for Claude Code. Works with various platforms (K8s, AWS, cloud providers).
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: infrastructure
  runtime: multi
  platform: multi
  tags: [deployment, blue-green, zero-downtime, rollback, release]
allowed-tools: Bash(kubectl:*) Bash(aws:*) Read Write
---

# Blue-Green Deployment

## When to use this skill

Use when deploying applications with zero-downtime requirements.

**Primary Use Cases:**
- Zero-downtime deployments
- Instant rollback capability
- Production validation before traffic switch
- Database migration with rollback
- Critical application updates

**Trigger Keywords:**
Blue-green deployment, zero downtime, rollback, traffic switching, deployment strategy

**Related Skills:**
- `k8s-deployment-manifests` - Kubernetes deployments
- `aws-lambda-deployment` - AWS deployments

## Prerequisites

### Required Setup
- Two identical environments (blue and green)
- Load balancer or traffic router
- Health check endpoints

## Instructions

### Step 1: Understand Blue-Green Architecture

```
                    ┌─────────────────┐
                    │  Load Balancer  │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
       ┌──────▼─────┐  ┌─────▼──────┐
       │    BLUE    │  │   GREEN    │
       │  (Active)  │  │ (Inactive) │
       │   v1.0.0   │  │   v1.1.0   │
       └────────────┘  └────────────┘
```

### Step 2: Kubernetes Implementation

```yaml
# blue-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-blue
  labels:
    app: myapp
    version: blue
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
      version: blue
  template:
    metadata:
      labels:
        app: myapp
        version: blue
    spec:
      containers:
        - name: app
          image: myapp:1.0.0
          ports:
            - containerPort: 3000
---
# green-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-green
  labels:
    app: myapp
    version: green
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
      version: green
  template:
    metadata:
      labels:
        app: myapp
        version: green
    spec:
      containers:
        - name: app
          image: myapp:1.1.0
```

### Step 3: Service Traffic Switch

```yaml
# service.yaml - Points to active version
apiVersion: v1
kind: Service
metadata:
  name: myapp
spec:
  selector:
    app: myapp
    version: blue  # Switch to 'green' for release
  ports:
    - port: 80
      targetPort: 3000
```

```bash
# Switch traffic to green
kubectl patch service myapp -p '{"spec":{"selector":{"version":"green"}}}'

# Rollback to blue
kubectl patch service myapp -p '{"spec":{"selector":{"version":"blue"}}}'
```

### Step 4: Deployment Script

```bash
#!/bin/bash
# deploy-blue-green.sh

NEW_VERSION=$1
CURRENT=$(kubectl get svc myapp -o jsonpath='{.spec.selector.version}')

if [ "$CURRENT" = "blue" ]; then
  TARGET="green"
else
  TARGET="blue"
fi

echo "Deploying to $TARGET environment..."

# Update inactive environment
kubectl set image deployment/app-$TARGET app=myapp:$NEW_VERSION

# Wait for rollout
kubectl rollout status deployment/app-$TARGET

# Run health checks
HEALTH=$(curl -s http://app-$TARGET/health | jq -r '.status')
if [ "$HEALTH" != "healthy" ]; then
  echo "Health check failed, aborting"
  exit 1
fi

# Switch traffic
kubectl patch service myapp -p "{\"spec\":{\"selector\":{\"version\":\"$TARGET\"}}}"

echo "Traffic switched to $TARGET"
```

## Examples

### Example 1: AWS ALB Blue-Green

```bash
# Update target group weights
aws elbv2 modify-rule \
  --rule-arn $RULE_ARN \
  --actions Type=forward,ForwardConfig='{
    "TargetGroups": [
      {"TargetGroupArn": "'$BLUE_TG'", "Weight": 0},
      {"TargetGroupArn": "'$GREEN_TG'", "Weight": 100}
    ]
  }'
```

### Example 2: Vercel Blue-Green

```bash
# Deploy to preview
vercel

# Test preview URL
curl https://preview-url.vercel.app/health

# Promote to production
vercel promote https://preview-url.vercel.app
```

## Edge Cases

### Case 1: Database Schema Changes
**Handling**: Use backward-compatible migrations, deploy schema first.

### Case 2: Session Persistence
**Handling**: Use external session store (Redis) shared between environments.

## Troubleshooting

### Issue: Traffic not switching
**Solution**: Verify service selector matches deployment labels.

### Issue: Health check failing
**Solution**: Ensure new version has identical health endpoint.

## Best Practices

1. **Validate before switch** - Run smoke tests on inactive environment
2. **Keep both versions running** - Quick rollback capability
3. **Database compatibility** - Schema changes must be backward compatible
4. **Monitor during switch** - Watch metrics during transition

## Success Criteria

- [ ] Both environments deployed successfully
- [ ] Health checks pass on new version
- [ ] Traffic switches without errors
- [ ] Rollback completes in under 1 minute

## References

- [Blue-Green Deployment](https://martinfowler.com/bliki/BlueGreenDeployment.html)
- [Kubernetes Blue-Green](https://kubernetes.io/docs/concepts/cluster-administration/manage-deployment/)
