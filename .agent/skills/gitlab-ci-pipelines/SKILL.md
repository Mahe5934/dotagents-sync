---
name: gitlab-ci-pipelines
description: Build CI/CD pipelines with GitLab CI/CD for testing, building, and deploying applications. Covers .gitlab-ci.yml syntax, stages, jobs, and deployment strategies. Use when setting up automation in GitLab repositories.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires GitLab repository with CI/CD enabled.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: gitlab
  category: infrastructure
  runtime: multi
  platform: gitlab
  tags: [gitlab, ci-cd, pipelines, automation, deployment]
allowed-tools: Bash(git:*) Read Write
---

# GitLab CI Pipelines

## When to use this skill

Use when setting up CI/CD pipelines in GitLab.

**Primary Use Cases:**
- Automating test runs in GitLab
- Building and deploying applications
- Docker image builds with GitLab Registry
- Multi-stage deployment pipelines
- Environment-specific deployments

**Trigger Keywords:**
GitLab CI, .gitlab-ci.yml, GitLab pipelines, GitLab deployment, CI/CD GitLab

**Related Skills:**
- `docker-multi-stage-builds` - Container builds
- `k8s-deployment-manifests` - K8s deployments

## Prerequisites

### Required Setup
- GitLab repository with CI/CD enabled
- GitLab Runner available
- CI/CD variables configured

## Instructions

### Step 1: Create Basic Pipeline

```yaml
# .gitlab-ci.yml
stages:
  - test
  - build
  - deploy

variables:
  NODE_VERSION: "20"

cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - node_modules/

test:
  stage: test
  image: node:${NODE_VERSION}
  script:
    - npm ci
    - npm run lint
    - npm run typecheck
    - npm test -- --coverage
  artifacts:
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml
```

### Step 2: Add Build Stage

```yaml
build:
  stage: build
  image: node:${NODE_VERSION}
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/
    expire_in: 1 week
  only:
    - main
    - tags
```

### Step 3: Add Deployment

```yaml
deploy_staging:
  stage: deploy
  image: alpine:latest
  environment:
    name: staging
    url: https://staging.example.com
  script:
    - apk add --no-cache rsync openssh
    - rsync -avz dist/ user@staging:/app/
  only:
    - main

deploy_production:
  stage: deploy
  image: alpine:latest
  environment:
    name: production
    url: https://example.com
  script:
    - rsync -avz dist/ user@production:/app/
  when: manual
  only:
    - tags
```

### Step 4: Docker Build

```yaml
docker_build:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
  only:
    - main
```

## Examples

### Example 1: Full Pipeline

```yaml
stages:
  - test
  - build
  - deploy

test:
  stage: test
  image: node:20
  script:
    - npm ci
    - npm test

build:
  stage: build
  image: node:20
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/

deploy:
  stage: deploy
  script:
    - ./deploy.sh
  environment:
    name: production
  when: manual
  only:
    - main
```

### Example 2: Matrix Jobs

```yaml
test:
  stage: test
  parallel:
    matrix:
      - NODE_VERSION: ["18", "20"]
  image: node:$NODE_VERSION
  script:
    - npm ci
    - npm test
```

## Edge Cases

### Case 1: Long-Running Jobs
**Handling**: Set appropriate timeouts.

```yaml
job:
  timeout: 2 hours
```

### Case 2: Conditional Execution
**Handling**: Use `rules` for complex conditions.

```yaml
job:
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
```

## Troubleshooting

### Issue: Pipeline not starting
**Solution**: Check `.gitlab-ci.yml` syntax with CI Lint.

### Issue: Variable not available
**Solution**: Check variable scope (project/group/protected).

## Best Practices

1. **Use stages** - Organize pipeline logically
2. **Cache dependencies** - Faster pipelines
3. **Use artifacts** - Share between jobs
4. **Manual production** - Prevent accidental deploys

## Success Criteria

- [ ] Pipeline runs on merge requests
- [ ] Tests pass before merge
- [ ] Artifacts generated correctly
- [ ] Deployment works for target environment

## References

- [GitLab CI/CD Docs](https://docs.gitlab.com/ee/ci/)
- [.gitlab-ci.yml Reference](https://docs.gitlab.com/ee/ci/yaml/)
