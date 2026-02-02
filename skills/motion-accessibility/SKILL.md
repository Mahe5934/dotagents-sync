---
name: motion-accessibility
description: Accessible animation patterns for users with motion sensitivities. Covers prefers-reduced-motion, focus management, timing considerations, and WCAG compliance. Use when ensuring animations are accessible to all users.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic patterns.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [accessibility, animation, reduced-motion, a11y, wcag]
allowed-tools: Read Write
---

# Motion Accessibility

## When to use this skill

Use this skill to make animations accessible to users with vestibular disorders or motion sensitivities.

**Primary Use Cases:**
- Respecting prefers-reduced-motion
- Providing animation controls
- Ensuring focus visibility during animations
- Meeting WCAG motion requirements
- Testing for motion accessibility

**Trigger Keywords:**
reduced motion, motion accessibility, vestibular, animation a11y, wcag 2.3.3, pause animation

**Related Skills:**
- `animation-performance-safeguards` - Performance patterns
- `framer-motion-animations` - Animation implementation

---

## Instructions

### Step 1: Detect Reduced Motion Preference

```tsx
import { useEffect, useState } from 'react';

function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(query.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    query.addEventListener('change', handler);
    return () => query.removeEventListener('change', handler);
  }, []);

  return prefersReducedMotion;
}
```

### Step 2: CSS-Only Reduced Motion

```css
/* Default animations */
.animated {
  transition: transform 0.3s ease;
}

.animated:hover {
  transform: scale(1.1);
}

/* Disable for reduced motion */
@media (prefers-reduced-motion: reduce) {
  .animated {
    transition: none;
  }

  .animated:hover {
    transform: none;
  }
}

/* Or provide alternative */
@media (prefers-reduced-motion: reduce) {
  .animated {
    transition: opacity 0.1s ease;
  }

  .animated:hover {
    opacity: 0.8;
  }
}
```

### Step 3: React Component Pattern

```tsx
import { motion, useReducedMotion } from 'framer-motion';

function AccessibleFadeIn({ children }: { children: React.ReactNode }) {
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

### Step 4: Provide Animation Controls

```tsx
import { createContext, useContext, useState } from 'react';

interface MotionContextType {
  animationsEnabled: boolean;
  toggleAnimations: () => void;
}

const MotionContext = createContext<MotionContextType>({
  animationsEnabled: true,
  toggleAnimations: () => {},
});

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const systemPreference = useReducedMotion();
  const [userPreference, setUserPreference] = useState<boolean | null>(null);

  const animationsEnabled = userPreference ?? !systemPreference;

  return (
    <MotionContext.Provider
      value={{
        animationsEnabled,
        toggleAnimations: () => setUserPreference(!animationsEnabled),
      }}
    >
      {children}
    </MotionContext.Provider>
  );
}

export function AnimationToggle() {
  const { animationsEnabled, toggleAnimations } = useContext(MotionContext);

  return (
    <button
      onClick={toggleAnimations}
      aria-pressed={animationsEnabled}
    >
      {animationsEnabled ? 'Disable' : 'Enable'} Animations
    </button>
  );
}
```

### Step 5: Pause Auto-Playing Animations

```tsx
function AutoPlayingCarousel({ items }: { items: string[] }) {
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Auto-pause for reduced motion preference
  const shouldAutoPlay = !prefersReducedMotion && !isPaused;

  useEffect(() => {
    if (!shouldAutoPlay) return;

    const interval = setInterval(() => {
      // Advance slide
    }, 5000);

    return () => clearInterval(interval);
  }, [shouldAutoPlay]);

  return (
    <div
      role="region"
      aria-label="Image carousel"
      aria-live={isPaused ? 'polite' : 'off'}
    >
      <button
        onClick={() => setIsPaused(!isPaused)}
        aria-label={isPaused ? 'Play carousel' : 'Pause carousel'}
      >
        {isPaused ? '▶️' : '⏸️'}
      </button>
      {/* Carousel content */}
    </div>
  );
}
```

---

## Examples

### Example 1: Safe Page Transitions

```tsx
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

// Avoid motion like sliding or scaling
// Just fade is safest for all users
```

### Example 2: Focus-Visible Animations

```css
/* Ensure focus is visible during animations */
.button:focus-visible {
  outline: 2px solid blue;
  outline-offset: 2px;
  /* Don't animate the outline */
  transition: transform 0.2s;
}

@media (prefers-reduced-motion: reduce) {
  .button:focus-visible {
    transition: none;
  }
}
```

---

## Edge Cases

### Case 1: Essential Motion

```tsx
// Some motion is essential for understanding
// (e.g., loading spinners, progress indicators)
function LoadingSpinner() {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    // Provide text alternative
    return <span>Loading...</span>;
  }

  return <Spinner />;
}
```

### Case 2: Parallax Effects

```tsx
// Parallax should be completely disabled
@media (prefers-reduced-motion: reduce) {
  .parallax {
    transform: none !important;
    position: relative; /* Remove fixed positioning */
  }
}
```

---

## Best Practices

1. **Default to less motion**: Start subtle, add more if needed
2. **Never rely on motion alone**: Provide visual indicators
3. **Pause controls**: Allow users to stop animations
4. **Test with prefers-reduced-motion**: Enable in OS settings
5. **Duration limits**: Keep under 5 seconds

---

## Success Criteria

- [ ] Respects prefers-reduced-motion
- [ ] User can pause all auto-playing content
- [ ] Focus visible during animations
- [ ] No parallax with reduced motion
- [ ] WCAG 2.3.3 compliant

---

## References

- [WCAG 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)
- [prefers-reduced-motion MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [A11y Project Motion](https://www.a11yproject.com/posts/understanding-vestibular-disorders/)
