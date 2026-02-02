---
name: framer-motion-animations
description: React animations with Framer Motion. Covers motion components, variants, gestures, keyframes, and transitions. Use when adding animations to React components, creating interactive UI elements, or building animated page transitions.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+, framer-motion 10+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: framer-motion
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [framer-motion, animation, react, gestures, transitions]
allowed-tools: Bash(npm:*) Read Write
---

# Framer Motion Animations

## When to use this skill

Use Framer Motion for declarative animations in React applications.

**Primary Use Cases:**
- Component enter/exit animations
- Gesture-based interactions (drag, hover, tap)
- Orchestrated animation sequences
- Spring physics animations
- SVG path animations

**Trigger Keywords:**
framer motion, motion component, animate, variants, gesture, spring animation, react animation

**Related Skills:**
- `framer-motion-layout-animations` - Layout transitions
- `react-spring-physics-animations` - Alternative physics library
- `animation-performance-safeguards` - Performance optimization

---

## Prerequisites

```bash
npm install framer-motion@^11.0.0
```

---

## Instructions

### Step 1: Basic Animations

```tsx
import { motion } from 'framer-motion';

// Simple animation
function FadeIn({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.div>
  );
}

// Multiple properties
function SlideUp({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
```

### Step 2: Use Variants

```tsx
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4 }
  },
  hover: { 
    scale: 1.02,
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
  },
  tap: { scale: 0.98 }
};

function Card({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      whileTap="tap"
      className="card"
    >
      {children}
    </motion.div>
  );
}
```

### Step 3: Stagger Children

```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 }
};

function List({ items }: { items: string[] }) {
  return (
    <motion.ul
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {items.map((item) => (
        <motion.li key={item} variants={itemVariants}>
          {item}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

### Step 4: Gesture Animations

```tsx
function DraggableCard() {
  return (
    <motion.div
      drag
      dragConstraints={{ left: -100, right: 100, top: -50, bottom: 50 }}
      dragElastic={0.2}
      whileDrag={{ scale: 1.1, cursor: 'grabbing' }}
      className="draggable-card"
    >
      Drag me
    </motion.div>
  );
}

function InteractiveButton() {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      Click me
    </motion.button>
  );
}
```

### Step 5: Exit Animations with AnimatePresence

```tsx
import { motion, AnimatePresence } from 'framer-motion';

function Modal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-content"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            Modal Content
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

---

## Examples

### Example 1: Page Transitions

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const pageVariants = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20 }
};

function AnimatedRoutes({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
```

### Example 2: SVG Animation

```tsx
function AnimatedCheckmark() {
  return (
    <motion.svg viewBox="0 0 24 24" width={48} height={48}>
      <motion.path
        d="M5 12l5 5L20 7"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}
```

---

## Edge Cases

### Case 1: Reduced Motion

```tsx
import { useReducedMotion } from 'framer-motion';

function AccessibleAnimation({ children }: { children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
    >
      {children}
    </motion.div>
  );
}
```

### Case 2: Animation Controls

```tsx
import { useAnimation } from 'framer-motion';

function ControlledAnimation() {
  const controls = useAnimation();

  const handleClick = async () => {
    await controls.start({ scale: 1.2 });
    await controls.start({ scale: 1 });
  };

  return (
    <motion.div animate={controls} onClick={handleClick}>
      Click to pulse
    </motion.div>
  );
}
```

---

## Troubleshooting

### Issue: Exit animations not working

**Solution:** Wrap with AnimatePresence and use unique keys:
```tsx
<AnimatePresence>
  {items.map(item => (
    <motion.div key={item.id} exit={{ opacity: 0 }}>
      {item.content}
    </motion.div>
  ))}
</AnimatePresence>
```

### Issue: Janky animations

**Solution:** Use `transform` properties and `will-change`:
```tsx
<motion.div style={{ willChange: 'transform' }} />
```

---

## Best Practices

1. **Use variants**: Cleaner, reusable animation definitions
2. **Respect reduced motion**: Check user preferences
3. **Keep animations subtle**: 200-500ms for UI interactions
4. **Use spring physics**: More natural feel than easing
5. **Avoid animating layout properties**: Stick to transforms

---

## Success Criteria

- [ ] Animations play smoothly at 60fps
- [ ] Exit animations work correctly
- [ ] Reduced motion preferences respected
- [ ] No layout thrashing
- [ ] Gestures respond immediately

---

## References

- [Framer Motion Docs](https://www.framer.com/motion/)
- [Animation Examples](https://www.framer.com/motion/examples/)
- [Gesture Docs](https://www.framer.com/motion/gestures/)
