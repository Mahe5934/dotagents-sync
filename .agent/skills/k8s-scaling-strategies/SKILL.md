---
name: k8s-scaling-strategies
description: Implement Kubernetes scaling strategies including HPA, VPA, cluster autoscaling, and custom metrics. Covers resource requests, limits, and scaling policies. Use when deploying containerized applications that need auto-scaling based on load.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Kubernetes 1.26+, kubectl.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: kubernetes
  category: infrastructure
  runtime: multi
  platform: k8s
  tags: [kubernetes, scaling, hpa, vpa, autoscaling, k8s, containers]
allowed-tools: Bash(kubectl:*) Read Write
---

# Kubernetes Scaling Strategies

## When to use this skill

Use this skill when implementing auto-scaling for Kubernetes workloads.

**Primary Use Cases:**
- Scaling pods based on CPU/memory utilization
- Implementing custom metrics-based scaling
- Setting up cluster autoscaling
- Configuring vertical pod autoscaling
- Managing resource requests and limits

**Trigger Keywords:**
HPA, VPA, Horizontal Pod Autoscaler, Vertical Pod Autoscaler, cluster autoscaler, resource limits, pod scaling, Kubernetes autoscaling, custom metrics

**Applicable Situations:**
- **Traffic Spikes**: Handle sudden load increases
- **Cost Optimization**: Scale down during low usage
- **Resource Efficiency**: Right-size pod resources
- **High Availability**: Maintain service levels

**Related Skills:**
- `k8s-deployment-manifests` - Deployment basics
- `docker-multi-stage-builds` - Container optimization

**When NOT to use:**
- Single-node development clusters
- Stateful workloads requiring manual scaling
- When consistent pod count is required

---

## Prerequisites

### Required Tools

```bash
# kubectl installed and configured
kubectl version --client

# Metrics server installed (for HPA)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

### Cluster Requirements
- Kubernetes 1.26+
- Metrics Server for HPA
- VPA installed for vertical scaling
- Cluster Autoscaler for node scaling

---

## Instructions

### Step 1: Configure Resource Requests and Limits

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-server
  template:
    metadata:
      labels:
        app: api-server
    spec:
      containers:
      - name: api
        image: myapp/api:v1.0.0
        resources:
          requests:
            cpu: "100m"      # 0.1 CPU core - used for scheduling
            memory: "128Mi"  # Used for scheduling
          limits:
            cpu: "500m"      # 0.5 CPU core - hard limit
            memory: "512Mi"  # OOMKilled if exceeded
        ports:
        - containerPort: 8080
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 10
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
```

**Why**: Requests determine scheduling; limits prevent resource exhaustion.

### Step 2: Horizontal Pod Autoscaler (HPA)

```yaml
# hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-server-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-server
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300  # Wait 5 min before scaling down
      policies:
      - type: Percent
        value: 10
        periodSeconds: 60  # Scale down 10% every minute
    scaleUp:
      stabilizationWindowSeconds: 0    # Scale up immediately
      policies:
      - type: Percent
        value: 100
        periodSeconds: 15  # Can double every 15 seconds
      - type: Pods
        value: 4
        periodSeconds: 15  # Or add 4 pods every 15 seconds
      selectPolicy: Max
```

**Apply:**
```bash
kubectl apply -f hpa.yaml
kubectl get hpa api-server-hpa -w
```

### Step 3: Custom Metrics HPA

```yaml
# custom-metrics-hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-server-custom-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-server
  minReplicas: 3
  maxReplicas: 30
  metrics:
  # Scale based on requests per second
  - type: Pods
    pods:
      metric:
        name: http_requests_per_second
      target:
        type: AverageValue
        averageValue: "1000"
  
  # Scale based on queue depth (external metric)
  - type: External
    external:
      metric:
        name: queue_depth
        selector:
          matchLabels:
            queue: orders
      target:
        type: AverageValue
        averageValue: "30"
```

**Required**: Prometheus Adapter or custom metrics API server.

### Step 4: Vertical Pod Autoscaler (VPA)

```yaml
# vpa.yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: api-server-vpa
  namespace: production
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-server
  updatePolicy:
    updateMode: "Auto"  # or "Off", "Initial", "Recreate"
  resourcePolicy:
    containerPolicies:
    - containerName: api
      minAllowed:
        cpu: "50m"
        memory: "64Mi"
      maxAllowed:
        cpu: "2"
        memory: "2Gi"
      controlledResources: ["cpu", "memory"]
      controlledValues: RequestsAndLimits
```

**Check recommendations:**
```bash
kubectl describe vpa api-server-vpa
```

### Step 5: Cluster Autoscaler Configuration

```yaml
# cluster-autoscaler-configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: cluster-autoscaler-status
  namespace: kube-system
data:
  status: |
    Cluster-autoscaler status at 2024-01-15 10:00:00
    
    Cluster-wide:
      Health: Healthy
      ScaleUp: NoActivity
      ScaleDown: NoCandidates
    
    NodeGroups:
      Name: default-pool
      Health: Healthy
      Min: 3
      Max: 10
      Current: 5
```

**For AWS EKS:**
```yaml
# cluster-autoscaler-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cluster-autoscaler
  namespace: kube-system
spec:
  replicas: 1
  selector:
    matchLabels:
      app: cluster-autoscaler
  template:
    metadata:
      labels:
        app: cluster-autoscaler
    spec:
      serviceAccountName: cluster-autoscaler
      containers:
      - name: cluster-autoscaler
        image: registry.k8s.io/autoscaling/cluster-autoscaler:v1.28.0
        command:
        - ./cluster-autoscaler
        - --v=4
        - --stderrthreshold=info
        - --cloud-provider=aws
        - --skip-nodes-with-local-storage=false
        - --expander=least-waste
        - --node-group-auto-discovery=asg:tag=k8s.io/cluster-autoscaler/enabled,k8s.io/cluster-autoscaler/my-cluster
        - --balance-similar-node-groups
        - --scale-down-enabled=true
        - --scale-down-delay-after-add=10m
        - --scale-down-unneeded-time=10m
```

---

## Examples

### Example 1: Multi-Metric HPA

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web-app-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web-app
  minReplicas: 2
  maxReplicas: 50
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 50
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 70
  - type: Pods
    pods:
      metric:
        name: packets-per-second
      target:
        type: AverageValue
        averageValue: "1k"
```

### Example 2: PodDisruptionBudget for Safe Scaling

```yaml
# pdb.yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-server-pdb
  namespace: production
spec:
  minAvailable: 2  # Or use maxUnavailable: 1
  selector:
    matchLabels:
      app: api-server
```

---

## Edge Cases

### Case 1: Thrashing (Rapid Scale Up/Down)

**Handling:**
```yaml
behavior:
  scaleDown:
    stabilizationWindowSeconds: 300  # 5 minute cooldown
```

### Case 2: HPA and VPA Conflict

**Handling:** Do not use HPA and VPA together for CPU/memory. Use VPA in "Off" mode for recommendations only:
```yaml
updatePolicy:
  updateMode: "Off"
```

---

## Troubleshooting

### Issue 1: HPA Shows Unknown Metrics

**Cause**: Metrics server not running

**Solution:**
```bash
kubectl get pods -n kube-system | grep metrics-server
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

### Issue 2: Pods Not Scaling Up

**Cause**: No resource requests defined

**Solution:** Add resource requests to container spec.

### Issue 3: Cluster Autoscaler Not Adding Nodes

**Cause**: Node group at max capacity or IAM issues

**Solution:** Check autoscaler logs:
```bash
kubectl logs -n kube-system -l app=cluster-autoscaler
```

---

## Best Practices

### 1. Set Appropriate Resource Requests

Base requests on actual usage from monitoring.

### 2. Use Stabilization Windows

Prevent thrashing with appropriate cooldown periods.

### 3. Monitor Scaling Events

```bash
kubectl get events --field-selector reason=SuccessfulRescale
```

---

## Success Criteria

- [ ] Resource requests and limits configured
- [ ] HPA responds to load changes
- [ ] Scale-down has stabilization window
- [ ] PodDisruptionBudget protects availability
- [ ] Cluster autoscaler adds nodes when needed
- [ ] No thrashing or excessive scaling

---

## References

### Official Documentation
- [Horizontal Pod Autoscaler](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)
- [Vertical Pod Autoscaler](https://github.com/kubernetes/autoscaler/tree/master/vertical-pod-autoscaler)
- [Cluster Autoscaler](https://github.com/kubernetes/autoscaler/tree/master/cluster-autoscaler)

### Related Skills
- [k8s-deployment-manifests](../k8s-deployment-manifests/SKILL.md)
- [docker-multi-stage-builds](../docker-multi-stage-builds/SKILL.md)
