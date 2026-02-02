---
name: css-view-transitions
description: Native CSS View Transitions API for smooth page and element transitions. Covers document.startViewTransition, custom animations, and cross-document transitions. Use when building smooth page transitions without JavaScript animation libraries.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Chrome 111+ or Safari 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: vanilla
  category: frontend
  runtime: browser
  platform: web
  tags: [view-transitions, css, animation, page-transition, native]
allowed-tools: Read Write
---

# CSS View Transitions

## When to use this skill

Use the View Transitions API for native, performant page and element transitions.

**Primary Use Cases:**
- Page-to-page transitions in SPAs
- Smooth DOM updates
- Shared element transitions
- List reordering animations
- Multi-page application transitions

**Trigger Keywords:**
view transitions, startViewTransition, page transition, cross-document, morphing

**Related Skills:**
- `framer-motion-layout-animations` - React alternative
- `animation-performance-safeguards` - Performance patterns

---

## Prerequisites

Browser support: Chrome 111+, Safari 18+, Edge 111+

```tsx
// Feature detection
function supportsViewTransitions() {
  return 'startViewTransition' in document;
}
```

---

## Instructions

### Step 1: Basic View Transition

```typescript
function updateContent(newContent: string) {
  if (!document.startViewTransition) {
    // Fallback for unsupported browsers
    document.querySelector('.content')!.innerHTML = newContent;
    return;
  }

  document.startViewTransition(() => {
    document.querySelector('.content')!.innerHTML = newContent;
  });
}
```

### Step 2: Custom Transition Animations

```css
/* Default fade animation */
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 0.3s;
}

/* Slide transition */
::view-transition-old(root) {
  animation: slide-out 0.3s ease-in-out;
}

::view-transition-new(root) {
  animation: slide-in 0.3s ease-in-out;
}

@keyframes slide-out {
  to { transform: translateX(-100%); }
}

@keyframes slide-in {
  from { transform: translateX(100%); }
}
```

### Step 3: Named View Transitions

```html
<!-- Mark elements for individual transitions -->
<img class="hero-image" style="view-transition-name: hero;">
<h1 class="title" style="view-transition-name: title;">
```

```css
/* Animate specific elements */
::view-transition-old(hero),
::view-transition-new(hero) {
  animation-duration: 0.5s;
}

::view-transition-old(title) {
  animation: fade-out 0.2s ease-out;
}

::view-transition-new(title) {
  animation: fade-in 0.2s ease-in;
}
```

### Step 4: React Integration

```tsx
import { useCallback } from 'react';

function useViewTransition() {
  const startTransition = useCallback((callback: () => void) => {
    if (!document.startViewTransition) {
      callback();
      return Promise.resolve();
    }

    return document.startViewTransition(callback).finished;
  }, []);

  return { startTransition };
}

// Usage
function ProductPage() {
  const { startTransition } = useViewTransition();
  const [product, setProduct] = useState(products[0]);

  const changeProduct = (newProduct: Product) => {
    startTransition(() => {
      setProduct(newProduct);
    });
  };

  return (
    <div>
      <img
        src={product.image}
        style={{ viewTransitionName: 'product-image' }}
      />
      <h1 style={{ viewTransitionName: 'product-title' }}>
        {product.name}
      </h1>
    </div>
  );
}
```

### Step 5: Handle Transition Promises

```typescript
async function navigateWithTransition(url: string) {
  const transition = document.startViewTransition(async () => {
    const response = await fetch(url);
    const html = await response.text();
    document.body.innerHTML = html;
  });

  // Wait for transition to be ready
  await transition.ready;
  console.log('Transition started');

  // Wait for transition to complete
  await transition.finished;
  console.log('Transition complete');
}
```

---

## Examples

### Example 1: Tab Content Transition

```tsx
function Tabs({ tabs }: { tabs: Tab[] }) {
  const [activeTab, setActiveTab] = useState(0);

  const changeTab = (index: number) => {
    if (!document.startViewTransition) {
      setActiveTab(index);
      return;
    }

    document.startViewTransition(() => {
      setActiveTab(index);
    });
  };

  return (
    <div>
      <div className="tab-buttons">
        {tabs.map((tab, i) => (
          <button key={i} onClick={() => changeTab(i)}>
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className="tab-content"
        style={{ viewTransitionName: 'tab-panel' }}
      >
        {tabs[activeTab].content}
      </div>
    </div>
  );
}
```

```css
::view-transition-old(tab-panel) {
  animation: fade-slide-out 0.2s ease-out;
}

::view-transition-new(tab-panel) {
  animation: fade-slide-in 0.2s ease-in;
}
```

---

## Edge Cases

### Case 1: Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(root),
  ::view-transition-new(root) {
    animation: none;
  }
}
```

### Case 2: Skip Transition

```typescript
const transition = document.startViewTransition(() => {
  // Update DOM
});

// Skip transition immediately
transition.skipTransition();
```

---

## Best Practices

1. **Feature detect**: Always check for support
2. **Short durations**: Keep under 300ms
3. **Respect reduced motion**: Disable for preference
4. **Unique names**: Each view-transition-name must be unique
5. **Fallback gracefully**: Updates should work without transitions

---

## Success Criteria

- [ ] Transitions work in supported browsers
- [ ] Fallback works in other browsers
- [ ] Reduced motion respected
- [ ] No layout shift during transitions
- [ ] Named elements animate correctly

---

## References

- [View Transitions API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
- [Chrome Docs](https://developer.chrome.com/docs/web-platform/view-transitions/)
- [Can I Use](https://caniuse.com/view-transitions)
