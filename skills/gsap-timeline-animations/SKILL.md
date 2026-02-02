---
name: gsap-timeline-animations
description: High-performance timeline animations with GSAP. Covers tweens, timelines, ScrollTrigger, and complex sequences. Use when building scroll-driven animations, marketing pages, or complex choreographed sequences.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires GSAP 3+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: gsap
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [gsap, timeline, scroll-animation, tweening]
allowed-tools: Bash(npm:*) Read Write
---

# GSAP Timeline Animations

## When to use this skill

Use GSAP for complex, high-performance animations with precise timing control.

**Primary Use Cases:**
- Scroll-triggered animations
- Complex timeline sequences
- Marketing landing pages
- Text animations
- SVG morphing

**Trigger Keywords:**
gsap, greensock, timeline, scrolltrigger, tween, animation sequence, scroll animation

**Related Skills:**
- `framer-motion-animations` - React-native alternative
- `animation-performance-safeguards` - Performance tips

---

## Prerequisites

```bash
npm install gsap@^3.12.0
```

---

## Instructions

### Step 1: Basic Tweens

```tsx
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function FadeInBox() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.from(boxRef.current, {
      opacity: 0,
      y: 50,
      duration: 1,
      ease: 'power3.out',
    });
  }, []);

  return <div ref={boxRef} className="box">Hello</div>;
}
```

### Step 2: Timeline Sequences

```tsx
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function AnimatedHero() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-title', { opacity: 0, y: 100, duration: 1 })
        .from('.hero-subtitle', { opacity: 0, y: 50, duration: 0.8 }, '-=0.5')
        .from('.hero-cta', { opacity: 0, scale: 0.8, duration: 0.5 }, '-=0.3')
        .from('.hero-image', { opacity: 0, x: 100, duration: 1 }, '-=0.8');
    }, containerRef);

    return () => ctx.revert(); // Cleanup
  }, []);

  return (
    <div ref={containerRef}>
      <h1 className="hero-title">Welcome</h1>
      <p className="hero-subtitle">Subtitle here</p>
      <button className="hero-cta">Get Started</button>
      <img className="hero-image" src="/hero.png" alt="" />
    </div>
  );
}
```

### Step 3: ScrollTrigger

```tsx
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function ScrollAnimatedSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.card', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          end: 'bottom 20%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        y: 100,
        stagger: 0.2,
        duration: 0.8,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="section">
      <div className="card">Card 1</div>
      <div className="card">Card 2</div>
      <div className="card">Card 3</div>
    </div>
  );
}
```

### Step 4: Parallax Scrolling

```tsx
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function ParallaxSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.parallax-bg', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
        y: -200,
      });

      gsap.to('.parallax-content', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
        y: 100,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="parallax-section">
      <div className="parallax-bg" />
      <div className="parallax-content">Content</div>
    </div>
  );
}
```

### Step 5: Text Animations

```tsx
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

function AnimatedText() {
  const textRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const split = new SplitText(textRef.current, { type: 'chars,words' });

    const ctx = gsap.context(() => {
      gsap.from(split.chars, {
        opacity: 0,
        y: 50,
        rotationX: -90,
        stagger: 0.02,
        duration: 0.8,
        ease: 'back.out',
      });
    });

    return () => {
      ctx.revert();
      split.revert();
    };
  }, []);

  return <h1 ref={textRef}>Animated Headline</h1>;
}
```

---

## Examples

### Example 1: Pin and Scrub

```tsx
useEffect(() => {
  const ctx = gsap.context(() => {
    gsap.to('.horizontal-panels', {
      x: () => -(document.querySelector('.horizontal-panels')!.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: '.horizontal-section',
        pin: true,
        scrub: 1,
        end: () => '+=' + document.querySelector('.horizontal-panels')!.scrollWidth,
      },
    });
  });

  return () => ctx.revert();
}, []);
```

### Example 2: Staggered Grid

```tsx
gsap.from('.grid-item', {
  opacity: 0,
  scale: 0.8,
  y: 50,
  stagger: {
    each: 0.1,
    from: 'center',
    grid: 'auto',
  },
  duration: 0.6,
});
```

---

## Edge Cases

### Case 1: React Strict Mode

```tsx
// Use gsap.context for proper cleanup
useEffect(() => {
  const ctx = gsap.context(() => {
    // Animations here
  }, containerRef);

  return () => ctx.revert();
}, []);
```

### Case 2: Dynamic Content

```tsx
// Refresh ScrollTrigger after content changes
useEffect(() => {
  ScrollTrigger.refresh();
}, [items]);
```

---

## Best Practices

1. **Use gsap.context()**: Essential for React cleanup
2. **Register plugins once**: Do it outside components
3. **Scope animations**: Use containerRef for targeting
4. **Optimize ScrollTrigger**: Use `once: true` when possible
5. **Test on mobile**: Touch scrolling differs

---

## Success Criteria

- [ ] Animations play smoothly at 60fps
- [ ] ScrollTrigger syncs with scroll
- [ ] Proper cleanup on unmount
- [ ] Works on mobile devices
- [ ] No memory leaks

---

## References

- [GSAP Docs](https://gsap.com/docs/v3/)
- [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- [GSAP React Guide](https://gsap.com/resources/React/)
