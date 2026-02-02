---
name: framer-motion-layout-animations
description: Layout animations and shared element transitions with Framer Motion. Covers layout prop, LayoutGroup, AnimatePresence, and shared layout animations. Use when animating layout changes, list reordering, or creating shared element transitions between routes.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+, framer-motion 10+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: framer-motion
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [framer-motion, layout, shared-element, transitions]
allowed-tools: Bash(npm:*) Read Write
---

# Framer Motion Layout Animations

## When to use this skill

Use layout animations for smooth transitions when elements change position or size.

**Primary Use Cases:**
- Animating list reordering
- Expanding/collapsing content
- Shared element transitions between views
- Tab/accordion animations
- Filtering and sorting animations

**Trigger Keywords:**
layout animation, shared element, layoutId, LayoutGroup, list reorder, expand animation

**Related Skills:**
- `framer-motion-animations` - Basic animations
- `animation-performance-safeguards` - Performance tips

---

## Prerequisites

```bash
npm install framer-motion@^11.0.0
```

---

## Instructions

### Step 1: Basic Layout Animation

```tsx
import { motion } from 'framer-motion';
import { useState } from 'react';

function ExpandableCard() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      layout
      onClick={() => setIsExpanded(!isExpanded)}
      style={{
        width: isExpanded ? 300 : 150,
        height: isExpanded ? 200 : 100,
        borderRadius: 12,
        backgroundColor: '#3b82f6',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    />
  );
}
```

### Step 2: Animate List Reordering

```tsx
import { motion, Reorder } from 'framer-motion';
import { useState } from 'react';

interface Item {
  id: string;
  label: string;
}

function ReorderableList() {
  const [items, setItems] = useState<Item[]>([
    { id: '1', label: 'Item 1' },
    { id: '2', label: 'Item 2' },
    { id: '3', label: 'Item 3' },
  ]);

  return (
    <Reorder.Group values={items} onReorder={setItems}>
      {items.map((item) => (
        <Reorder.Item
          key={item.id}
          value={item}
          whileDrag={{ scale: 1.05, boxShadow: '0 5px 20px rgba(0,0,0,0.2)' }}
        >
          {item.label}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
```

### Step 3: Shared Layout Animations

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

function Tabs() {
  const [activeTab, setActiveTab] = useState('tab1');

  return (
    <div className="tabs">
      {['tab1', 'tab2', 'tab3'].map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          style={{ position: 'relative' }}
        >
          {tab}
          {activeTab === tab && (
            <motion.div
              layoutId="activeTab"
              className="active-indicator"
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 2,
                backgroundColor: '#3b82f6',
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
```

### Step 4: Expand to Full Screen

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface Card {
  id: string;
  title: string;
}

function CardGrid({ cards }: { cards: Card[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedCard = cards.find((c) => c.id === selectedId);

  return (
    <>
      <div className="grid">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            layoutId={card.id}
            onClick={() => setSelectedId(card.id)}
            className="card"
          >
            <motion.h2 layoutId={`title-${card.id}`}>{card.title}</motion.h2>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedCard && (
          <motion.div
            layoutId={selectedCard.id}
            className="card-expanded"
            onClick={() => setSelectedId(null)}
          >
            <motion.h2 layoutId={`title-${selectedCard.id}`}>
              {selectedCard.title}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Expanded content here...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

### Step 5: LayoutGroup for Isolated Animations

```tsx
import { motion, LayoutGroup } from 'framer-motion';

function MultipleLayoutGroups() {
  return (
    <div className="container">
      {/* Each LayoutGroup isolates layoutId scope */}
      <LayoutGroup id="group1">
        <TabSystem />
      </LayoutGroup>

      <LayoutGroup id="group2">
        <TabSystem />
      </LayoutGroup>
    </div>
  );
}
```

---

## Examples

### Example 1: Filtering Grid

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface Product {
  id: string;
  name: string;
  category: string;
}

function FilterableGrid({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState<string | null>(null);

  const filtered = filter
    ? products.filter((p) => p.category === filter)
    : products;

  return (
    <>
      <div className="filters">
        <button onClick={() => setFilter(null)}>All</button>
        <button onClick={() => setFilter('electronics')}>Electronics</button>
        <button onClick={() => setFilter('clothing')}>Clothing</button>
      </div>

      <motion.div layout className="grid">
        <AnimatePresence>
          {filtered.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="product-card"
            >
              {product.name}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
```

### Example 2: Accordion

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

function Accordion({ items }: { items: AccordionItem[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="accordion">
      {items.map((item) => (
        <motion.div key={item.id} layout className="accordion-item">
          <motion.header
            layout
            onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
          >
            {item.title}
          </motion.header>

          <AnimatePresence>
            {expandedId === item.id && (
              <motion.section
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {item.content}
              </motion.section>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
```

---

## Edge Cases

### Case 1: Crossfade Between Elements

```tsx
<AnimatePresence mode="wait">
  <motion.img
    key={currentImage}
    src={currentImage}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  />
</AnimatePresence>
```

### Case 2: Disable Layout Animation

```tsx
// Temporarily disable layout animation
<motion.div layout={!isAnimating} />
```

---

## Troubleshooting

### Issue: Layout jumps unexpectedly

**Solution:** Ensure parent has `layout` prop and use `layoutId` for shared elements.

### Issue: Performance issues with many items

**Solution:** Use `layout="position"` instead of full layout:
```tsx
<motion.div layout="position" />
```

---

## Best Practices

1. **Use layoutId for shared elements**: Enables smooth transitions
2. **Wrap with LayoutGroup**: Isolate layout scopes
3. **Use layout="position"**: When only position changes
4. **Add AnimatePresence**: For enter/exit animations
5. **Spring transitions**: More natural than tween

---

## Success Criteria

- [ ] Layout changes animate smoothly
- [ ] Shared elements transition correctly
- [ ] No layout thrashing
- [ ] Performance stays above 60fps
- [ ] Works across route changes

---

## References

- [Layout Animations](https://www.framer.com/motion/layout-animations/)
- [Shared Layout](https://www.framer.com/motion/animate-shared-layout/)
- [Reorder Component](https://www.framer.com/motion/reorder/)
