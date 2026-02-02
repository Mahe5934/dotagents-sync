---
name: animation-performance-safeguards
description: Performance optimization patterns for web animations. Covers GPU acceleration, layout thrashing prevention, frame rate monitoring, and animation budgets. Use when animations feel janky, cause frame drops, or need optimization.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic patterns.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [animation, performance, gpu, optimization, fps]
allowed-tools: Read Write
---

# Animation Performance Safeguards

## When to use this skill

Use this skill to diagnose and fix animation performance issues.

**Primary Use Cases:**
- Fixing janky or stuttering animations
- Preventing layout thrashing
- Optimizing GPU usage
- Setting animation budgets
- Monitoring frame rates

**Trigger Keywords:**
animation performance, janky animation, frame drop, gpu acceleration, layout thrashing, fps

**Related Skills:**
- `framer-motion-animations` - Framer Motion patterns
- `gsap-timeline-animations` - GSAP patterns
- `core-web-vitals-optimization` - Overall performance

---

## Prerequisites

Browser DevTools (Performance panel, Rendering panel)

---

## Instructions

### Step 1: Use Transform and Opacity Only

```css
/* GOOD - Only triggers composite */
.animated {
  transform: translateX(100px);
  opacity: 0.5;
}

/* BAD - Triggers layout and paint */
.animated-bad {
  left: 100px;
  width: 200px;
  background-color: red;
}
```

```tsx
// React example
function GoodAnimation() {
  return (
    <motion.div
      animate={{ x: 100, opacity: 0.5 }} // Good
      // animate={{ left: 100 }} // Bad - causes layout
    />
  );
}
```

### Step 2: Promote Layers Wisely

```css
/* Promote element to its own layer */
.animated-element {
  will-change: transform;
  /* or */
  transform: translateZ(0);
}

/* Remove after animation completes */
.animation-complete {
  will-change: auto;
}
```

```tsx
function AnimatedCard() {
  const [animating, setAnimating] = useState(false);

  return (
    <div
      style={{ willChange: animating ? 'transform' : 'auto' }}
      onAnimationStart={() => setAnimating(true)}
      onAnimationEnd={() => setAnimating(false)}
    />
  );
}
```

### Step 3: Prevent Layout Thrashing

```tsx
// BAD - causes layout thrashing
function badAnimation(elements: HTMLElement[]) {
  elements.forEach((el) => {
    const height = el.offsetHeight; // Force layout
    el.style.height = height * 2 + 'px'; // Trigger layout again
  });
}

// GOOD - batch reads and writes
function goodAnimation(elements: HTMLElement[]) {
  // Read phase
  const heights = elements.map((el) => el.offsetHeight);

  // Write phase
  requestAnimationFrame(() => {
    elements.forEach((el, i) => {
      el.style.height = heights[i] * 2 + 'px';
    });
  });
}
```

### Step 4: Use requestAnimationFrame

```tsx
function smoothAnimation(callback: FrameRequestCallback) {
  let frameId: number;

  const animate: FrameRequestCallback = (timestamp) => {
    callback(timestamp);
    frameId = requestAnimationFrame(animate);
  };

  frameId = requestAnimationFrame(animate);

  return () => cancelAnimationFrame(frameId);
}

// Usage
useEffect(() => {
  return smoothAnimation((time) => {
    // Animation logic here
  });
}, []);
```

### Step 5: Monitor Frame Rate

```tsx
function useFpsMonitor() {
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();

    const measure = () => {
      frameCount++;
      const now = performance.now();

      if (now - lastTime >= 1000) {
        setFps(Math.round(frameCount * 1000 / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }

      requestAnimationFrame(measure);
    };

    const id = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(id);
  }, []);

  return fps;
}
```

---

## Examples

### Example 1: Debounce Scroll Animations

```tsx
import { useDeferredValue, useEffect, useState } from 'react';

function ScrollAnimation() {
  const [scrollY, setScrollY] = useState(0);
  const deferredScrollY = useDeferredValue(scrollY);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ transform: `translateY(${deferredScrollY * 0.5}px)` }} />
  );
}
```

### Example 2: Animation Budget

```tsx
const ANIMATION_BUDGET_MS = 8; // 8ms for 60fps

function budgetedAnimation(items: HTMLElement[]) {
  let index = 0;

  function processChunk(deadline: IdleDeadline) {
    while (index < items.length && deadline.timeRemaining() > ANIMATION_BUDGET_MS) {
      // Process one item
      animateItem(items[index]);
      index++;
    }

    if (index < items.length) {
      requestIdleCallback(processChunk);
    }
  }

  requestIdleCallback(processChunk);
}
```

---

## Edge Cases

### Case 1: Reduced Motion

```tsx
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

if (prefersReducedMotion) {
  // Skip or simplify animation
  element.style.opacity = '1';
} else {
  // Run full animation
  animate(element);
}
```

### Case 2: Low-Power Mode

```tsx
// Check for battery status
navigator.getBattery?.().then((battery) => {
  if (battery.level < 0.2 && !battery.charging) {
    // Reduce animation complexity
    setAnimationQuality('low');
  }
});
```

---

## Troubleshooting

### Issue: Animations stutter

**Solution:** Check for layout properties being animated:
1. Open DevTools > Performance
2. Record animation
3. Look for purple (layout) or green (paint) bars

### Issue: High GPU memory usage

**Solution:** Remove `will-change` after animation:
```tsx
onAnimationEnd={() => {
  element.style.willChange = 'auto';
}}
```

---

## Best Practices

1. **Animate transforms only**: `translate`, `scale`, `rotate`
2. **Use will-change sparingly**: Only during animation
3. **Batch DOM reads/writes**: Avoid layout thrashing
4. **Use passive event listeners**: For scroll/touch
5. **Test on low-end devices**: Real-world performance

---

## Success Criteria

- [ ] Animations run at 60fps
- [ ] No layout thrashing in Performance panel
- [ ] GPU memory stable
- [ ] Works on mobile devices
- [ ] Reduced motion respected

---

## References

- [CSS Triggers](https://csstriggers.com/)
- [High Performance Animations](https://www.html5rocks.com/en/tutorials/speed/high-performance-animations/)
- [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
