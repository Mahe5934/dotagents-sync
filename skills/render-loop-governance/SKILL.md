---
name: render-loop-governance
description: Meta-skill for governing render loop performance in animation-heavy applications. Covers frame budget management, render prioritization, and jank prevention. Use when optimizing complex animations.
license: Apache-2.0
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: performance
  tags: [performance, rendering, animation, frame-rate]
---

# Render Loop Governance

## When to use this skill

Use when optimizing render performance in animation-heavy applications.

## Frame Budget

| Target FPS | Budget per Frame |
|------------|------------------|
| 60 FPS | 16.67ms |
| 30 FPS | 33.33ms |
| 120 FPS | 8.33ms |

## Optimization Strategies

### requestAnimationFrame
```typescript
let lastTime = 0;
const targetFPS = 60;
const frameInterval = 1000 / targetFPS;

function render(currentTime: number) {
  const delta = currentTime - lastTime;
  
  if (delta >= frameInterval) {
    lastTime = currentTime - (delta % frameInterval);
    // Render frame
    updateScene();
    drawFrame();
  }
  
  requestAnimationFrame(render);
}
```

### Priority Rendering
```markdown
1. Critical animations (user-triggered)
2. Important animations (feedback)
3. Ambient animations (decorative)
4. Skip if over budget
```

### Frame Skipping
```typescript
if (performance.now() - frameStart > 12) {
  // Over budget - skip non-essential work
  skipAmbientAnimations();
}
```

## Monitoring

```typescript
const stats = new Stats();
document.body.appendChild(stats.dom);

function animate() {
  stats.begin();
  // render
  stats.end();
  requestAnimationFrame(animate);
}
```

## Success Criteria

- [ ] Consistent 60 FPS achieved
- [ ] No dropped frames on interaction
- [ ] Budget monitored in dev
- [ ] Low-priority work deferred
