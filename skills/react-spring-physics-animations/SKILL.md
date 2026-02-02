---
name: react-spring-physics-animations
description: Physics-based React animations with react-spring. Covers springs, trails, transitions, and imperative API. Use when creating natural-feeling animations with physics simulations.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+, @react-spring/web 9+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react-spring
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [react-spring, physics, animation, spring, transitions]
allowed-tools: Bash(npm:*) Read Write
---

# React Spring Physics Animations

## When to use this skill

Use react-spring for physics-based animations that feel natural and responsive.

**Primary Use Cases:**
- Spring-based enter/exit animations
- Sequential animations with trails
- Interactive physics simulations
- Gesture-driven animations
- Complex orchestrated sequences

**Trigger Keywords:**
react-spring, spring animation, physics animation, useSpring, useTrail, animated

**Related Skills:**
- `framer-motion-animations` - Alternative animation library
- `animation-performance-safeguards` - Performance tips

---

## Prerequisites

```bash
npm install @react-spring/web@^9.7.0
```

---

## Instructions

### Step 1: Basic Spring Animation

```tsx
import { useSpring, animated } from '@react-spring/web';

function FadeIn({ children }: { children: React.ReactNode }) {
  const springs = useSpring({
    from: { opacity: 0, y: 20 },
    to: { opacity: 1, y: 0 },
  });

  return (
    <animated.div
      style={{
        opacity: springs.opacity,
        transform: springs.y.to((y) => `translateY(${y}px)`),
      }}
    >
      {children}
    </animated.div>
  );
}
```

### Step 2: Interactive Springs

```tsx
import { useSpring, animated, config } from '@react-spring/web';
import { useState } from 'react';

function ToggleBox() {
  const [isOpen, setIsOpen] = useState(false);

  const springs = useSpring({
    height: isOpen ? 200 : 0,
    opacity: isOpen ? 1 : 0,
    config: config.gentle,
  });

  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)}>Toggle</button>
      <animated.div
        style={{
          height: springs.height,
          opacity: springs.opacity,
          overflow: 'hidden',
        }}
      >
        Content here
      </animated.div>
    </div>
  );
}
```

### Step 3: Trail Animations

```tsx
import { useTrail, animated } from '@react-spring/web';

function StaggeredList({ items }: { items: string[] }) {
  const trail = useTrail(items.length, {
    from: { opacity: 0, x: -20 },
    to: { opacity: 1, x: 0 },
  });

  return (
    <ul>
      {trail.map((springs, index) => (
        <animated.li
          key={items[index]}
          style={{
            opacity: springs.opacity,
            transform: springs.x.to((x) => `translateX(${x}px)`),
          }}
        >
          {items[index]}
        </animated.li>
      ))}
    </ul>
  );
}
```

### Step 4: Transition Animations

```tsx
import { useTransition, animated } from '@react-spring/web';
import { useState } from 'react';

function Notifications({ messages }: { messages: string[] }) {
  const [items, setItems] = useState(messages);

  const transitions = useTransition(items, {
    from: { opacity: 0, height: 0, transform: 'translateX(100%)' },
    enter: { opacity: 1, height: 40, transform: 'translateX(0%)' },
    leave: { opacity: 0, height: 0, transform: 'translateX(-100%)' },
    keys: (item) => item,
  });

  return (
    <div className="notifications">
      {transitions((style, item) => (
        <animated.div style={style} className="notification">
          {item}
        </animated.div>
      ))}
    </div>
  );
}
```

### Step 5: Imperative Control

```tsx
import { useSpring, animated } from '@react-spring/web';

function ControlledAnimation() {
  const [springs, api] = useSpring(() => ({
    scale: 1,
    rotation: 0,
  }));

  const handleClick = async () => {
    await api.start({ scale: 1.2, rotation: 180 });
    await api.start({ scale: 1, rotation: 0 });
  };

  return (
    <animated.div
      onClick={handleClick}
      style={{
        transform: springs.scale
          .to((s) => `scale(${s})`)
          .to((t, r) => `${t} rotate(${springs.rotation.get()}deg)`),
      }}
    >
      Click me
    </animated.div>
  );
}
```

---

## Examples

### Example 1: Card Flip

```tsx
import { useSpring, animated, config } from '@react-spring/web';
import { useState } from 'react';

function FlipCard({ front, back }: { front: React.ReactNode; back: React.ReactNode }) {
  const [flipped, setFlipped] = useState(false);

  const { transform, opacity } = useSpring({
    opacity: flipped ? 1 : 0,
    transform: `perspective(600px) rotateY(${flipped ? 180 : 0}deg)`,
    config: config.slow,
  });

  return (
    <div className="flip-container" onClick={() => setFlipped(!flipped)}>
      <animated.div
        className="card front"
        style={{ opacity: opacity.to((o) => 1 - o), transform }}
      >
        {front}
      </animated.div>
      <animated.div
        className="card back"
        style={{
          opacity,
          transform: transform.to((t) => `${t} rotateY(180deg)`),
        }}
      >
        {back}
      </animated.div>
    </div>
  );
}
```

### Example 2: Number Counter

```tsx
import { useSpring, animated } from '@react-spring/web';

function Counter({ value }: { value: number }) {
  const { number } = useSpring({
    from: { number: 0 },
    number: value,
    config: { mass: 1, tension: 20, friction: 10 },
  });

  return <animated.span>{number.to((n) => n.toFixed(0))}</animated.span>;
}
```

---

## Edge Cases

### Case 1: Cancel Animation

```tsx
const [springs, api] = useSpring(() => ({ x: 0 }));

// Cancel all animations
api.stop();

// Cancel and reset
api.stop(true);
```

### Case 2: Reduced Motion

```tsx
import { useReducedMotion } from '@react-spring/web';

function AccessibleAnimation() {
  const prefersReducedMotion = useReducedMotion();

  const springs = useSpring({
    opacity: 1,
    y: 0,
    immediate: prefersReducedMotion,
  });
}
```

---

## Best Practices

1. **Use config presets**: `config.gentle`, `config.wobbly`, etc.
2. **Interpolate transforms**: Combine multiple transforms
3. **Respect reduced motion**: Check user preferences
4. **Use imperative API**: For complex sequences
5. **Memoize callbacks**: Prevent unnecessary re-renders

---

## Success Criteria

- [ ] Animations feel natural
- [ ] No jank or stuttering
- [ ] Reduced motion respected
- [ ] Memory stable during animations
- [ ] Responsive to interruption

---

## References

- [React Spring Docs](https://www.react-spring.dev/)
- [Spring Configs](https://www.react-spring.dev/docs/advanced/config)
- [Hooks API](https://www.react-spring.dev/docs/components/use-spring)
