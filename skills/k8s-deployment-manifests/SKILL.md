---
name: k8s-deployment-manifests
description: Create Kubernetes deployment manifests for container orchestration. Covers Deployments, Services, ConfigMaps, Secrets, and Ingress configuration. Use when deploying containerized applications to Kubernetes clusters.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires kubectl, Kubernetes cluster access.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: kubernetes
  category: infrastructure
  runtime: multi
  platform: k8s
  tags: [kubernetes, k8s, deployment, manifests, orchestration, containers]
allowed-tools: Bash(kubectl:*) Bash(helm:*) Read Write
---

# Kubernetes Deployment Manifests

## When to use this skill

Use when deploying containerized applications to Kubernetes clusters.

**Primary Use Cases:**
- Creating Kubernetes Deployments and Services
- Configuring ConfigMaps and Secrets
- Setting up Ingress for external access
- Managing rolling updates and scaling
- Implementing health checks and resource limits

**Trigger Keywords:**
Kubernetes, K8s, deployment manifest, kubectl, pods, services, ingress, ConfigMap

**Related Skills:**
- `docker-multi-stage-builds` - Container images for K8s
- `k8s-scaling-strategies` - Auto-scaling patterns

## Prerequisites

### Required Tools
- **kubectl** (1.28.0+)
- **Docker** (for building images)
- **Kubernetes cluster** (local or cloud)

```bash
kubectl version --client
kubectl cluster-info
```

## Instructions

### Step 1: Create Deployment

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  labels:
    app: my-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: my-app
          image: my-app:1.0.0
          ports:
            - containerPort: 3000
          resources:
            requests:
              memory: "128Mi"
              cpu: "100m"
            limits:
              memory: "256Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 5
          envFrom:
            - configMapRef:
                name: my-app-config
            - secretRef:
                name: my-app-secrets
```

### Step 2: Create Service

```yaml
# service.yaml
apiVersion: v1
kind: Service
metadata:
  name: my-app-service
spec:
  selector:
    app: my-app
  ports:
    - port: 80
      targetPort: 3000
      protocol: TCP
  type: ClusterIP
```

### Step 3: Create ConfigMap and Secret

```yaml
# configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: my-app-config
data:
  NODE_ENV: "production"
  LOG_LEVEL: "info"
---
# secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: my-app-secrets
type: Opaque
stringData:
  DATABASE_URL: "postgres://user:pass@host/db"
  API_KEY: "secret-key"
```

### Step 4: Create Ingress

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-app-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  rules:
    - host: my-app.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: my-app-service
                port:
                  number: 80
  tls:
    - hosts:
        - my-app.example.com
      secretName: my-app-tls
```

### Step 5: Apply Manifests

```bash
# Apply all manifests
kubectl apply -f .

# Check deployment status
kubectl get deployments
kubectl get pods
kubectl get services

# View logs
kubectl logs -l app=my-app -f
```

## Examples

### Example 1: Complete Application Stack

```yaml
# kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
  - configmap.yaml
  - secret.yaml
  - ingress.yaml
```

```bash
kubectl apply -k .
```

### Example 2: Rolling Update

```bash
# Update image
kubectl set image deployment/my-app my-app=my-app:2.0.0

# Check rollout status
kubectl rollout status deployment/my-app

# Rollback if needed
kubectl rollout undo deployment/my-app
```

## Edge Cases

### Case 1: Pod Eviction
**Handling**: Set proper resource requests/limits and PodDisruptionBudget.

### Case 2: DNS Resolution Delay
**Handling**: Use readiness probes to prevent traffic before ready.

## Troubleshooting

### Issue: Pods in CrashLoopBackOff
**Solution**: `kubectl logs <pod>` and `kubectl describe pod <pod>`

### Issue: Service not reachable
**Solution**: Check selector labels match deployment labels.

## Best Practices

1. **Set resource limits** - Prevent resource exhaustion
2. **Use health probes** - Enable self-healing
3. **Version images** - Never use `latest` tag
4. **Namespace isolation** - Separate environments

## Success Criteria

- [ ] Deployment creates healthy pods
- [ ] Service routes traffic correctly
- [ ] ConfigMaps/Secrets mounted properly
- [ ] Ingress accessible externally

## References

- [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
- [Services](https://kubernetes.io/docs/concepts/services-networking/service/)
- [ConfigMaps](https://kubernetes.io/docs/concepts/configuration/configmap/)
