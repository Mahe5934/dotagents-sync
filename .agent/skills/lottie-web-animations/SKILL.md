---
name: lottie-web-animations
description: Lottie animations for web applications. Covers loading After Effects animations, interactivity, and React integration. Use when implementing complex vector animations exported from After Effects or Lottie files.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires lottie-web or @lottiefiles/react-lottie-player.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: lottie
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [lottie, animation, after-effects, vector, json]
allowed-tools: Bash(npm:*) Read Write
---

# Lottie Web Animations

## When to use this skill

Use Lottie for complex vector animations exported from After Effects.

**Primary Use Cases:**
- Loading/splash screen animations
- Micro-interactions and icons
- Onboarding illustrations
- Success/error state animations
- Brand animations

**Trigger Keywords:**
lottie, after effects, bodymovin, json animation, vector animation, animated icon

**Related Skills:**
- `framer-motion-animations` - Code-based animations
- `animation-performance-safeguards` - Performance tips

---

## Prerequisites

```bash
npm install lottie-web@^5.12.0
# Or for React
npm install @lottiefiles/react-lottie-player@^3.5.0
```

---

## Instructions

### Step 1: Basic Lottie Player

```tsx
import Lottie from 'lottie-web';
import { useEffect, useRef } from 'react';

function LottieAnimation({ src }: { src: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<ReturnType<typeof Lottie.loadAnimation>>();

  useEffect(() => {
    if (!containerRef.current) return;

    animationRef.current = Lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: src,
    });

    return () => {
      animationRef.current?.destroy();
    };
  }, [src]);

  return <div ref={containerRef} />;
}
```

### Step 2: React Lottie Player

```tsx
import { Player } from '@lottiefiles/react-lottie-player';

function Animation() {
  return (
    <Player
      autoplay
      loop
      src="/animations/success.json"
      style={{ height: '200px', width: '200px' }}
    />
  );
}
```

### Step 3: Control Playback

```tsx
import { useRef } from 'react';
import { Player } from '@lottiefiles/react-lottie-player';

function ControlledAnimation() {
  const playerRef = useRef<Player>(null);

  return (
    <div>
      <Player
        ref={playerRef}
        src="/animations/toggle.json"
        style={{ height: '100px', width: '100px' }}
      />
      <button onClick={() => playerRef.current?.play()}>Play</button>
      <button onClick={() => playerRef.current?.pause()}>Pause</button>
      <button onClick={() => playerRef.current?.stop()}>Stop</button>
    </div>
  );
}
```

### Step 4: Interactive Animations

```tsx
import Lottie, { AnimationItem } from 'lottie-web';
import { useEffect, useRef, useState } from 'react';

function InteractiveAnimation({ src }: { src: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<AnimationItem>();
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    animationRef.current = Lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      path: src,
    });

    return () => animationRef.current?.destroy();
  }, [src]);

  useEffect(() => {
    if (isHovered) {
      animationRef.current?.setDirection(1);
      animationRef.current?.play();
    } else {
      animationRef.current?.setDirection(-1);
      animationRef.current?.play();
    }
  }, [isHovered]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    />
  );
}
```

### Step 5: Load Animation Data Inline

```tsx
import Lottie from 'lottie-web';
import animationData from './success-animation.json';

function InlineAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const animation = Lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      animationData, // Inline JSON data
    });

    return () => animation.destroy();
  }, []);

  return <div ref={containerRef} />;
}
```

---

## Examples

### Example 1: One-Time Success Animation

```tsx
function SuccessAnimation({ onComplete }: { onComplete: () => void }) {
  return (
    <Player
      autoplay
      src="/animations/success-check.json"
      style={{ height: '120px' }}
      onEvent={(event) => {
        if (event === 'complete') {
          onComplete();
        }
      }}
    />
  );
}
```

### Example 2: Scroll-Triggered Animation

```tsx
import { useInView } from 'react-intersection-observer';

function ScrollAnimation({ src }: { src: string }) {
  const { ref, inView } = useInView({ triggerOnce: true });

  return (
    <div ref={ref}>
      {inView && (
        <Player
          autoplay
          src={src}
          style={{ height: '300px' }}
        />
      )}
    </div>
  );
}
```

---

## Edge Cases

### Case 1: Reduced Motion

```tsx
function AccessibleAnimation({ src }: { src: string }) {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion) {
    return <img src="/static-fallback.svg" alt="Animation" />;
  }

  return <Player autoplay loop src={src} />;
}
```

### Case 2: Loading State

```tsx
import { Suspense, lazy } from 'react';

const LottiePlayer = lazy(() =>
  import('@lottiefiles/react-lottie-player').then((m) => ({ default: m.Player }))
);

function LazyAnimation({ src }: { src: string }) {
  return (
    <Suspense fallback={<div className="animation-placeholder" />}>
      <LottiePlayer src={src} autoplay loop />
    </Suspense>
  );
}
```

---

## Best Practices

1. **Optimize file size**: Simplify After Effects layers
2. **Use SVG renderer**: Best quality and performance
3. **Lazy load**: Import dynamically when needed
4. **Cleanup on unmount**: Always destroy animations
5. **Provide fallbacks**: For reduced motion users

---

## Success Criteria

- [ ] Animations load and play correctly
- [ ] Cleanup on component unmount
- [ ] Reduced motion supported
- [ ] File sizes optimized
- [ ] Interactive controls work

---

## References

- [Lottie Web](https://github.com/airbnb/lottie-web)
- [LottieFiles](https://lottiefiles.com/)
- [Lottie React Player](https://www.npmjs.com/package/@lottiefiles/react-lottie-player)
