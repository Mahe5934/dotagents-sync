---
name: tailwind-css-patterns
description: Build modern UIs with Tailwind CSS utility-first patterns. Covers component styling, responsive design, dark mode, and design system integration. Use when styling React or Next.js applications with Tailwind CSS.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Tailwind CSS 3.4+ and PostCSS.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: tailwind
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [tailwind, css, styling, responsive, dark-mode, ui, design-system]
allowed-tools: Bash(npm:*) Read Write
---

# Tailwind CSS Patterns

## When to use this skill

Use this skill for implementing UI styling with Tailwind CSS utility classes, creating consistent design systems, and building responsive, accessible components.

**Primary Use Cases:**
- Styling React/Next.js components
- Implementing responsive designs
- Creating dark mode themes
- Building reusable component libraries
- Design system implementation

**Trigger Keywords:**
Tailwind CSS, utility classes, responsive design, dark mode, Tailwind components, styling, CSS utilities

**Related Skills:**
- `framer-motion-animations` - Animation integration
- `design-consistency-check` - Design system validation
- `frontend-performance-optimization` - CSS optimization

---

## Prerequisites

### Required Packages

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Configuration

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class', // or 'media'
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
      },
    },
  },
  plugins: [],
};
```

---

## Instructions

### Step 1: Core Utility Patterns

```tsx
// Spacing and Layout
<div className="p-4 m-2 space-y-4">
  <div className="px-6 py-3">Padding</div>
  <div className="mx-auto max-w-7xl">Centered container</div>
</div>

// Flexbox
<div className="flex items-center justify-between gap-4">
  <span>Left</span>
  <span>Right</span>
</div>

// Grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <div>Card 1</div>
  <div>Card 2</div>
  <div>Card 3</div>
</div>

// Typography
<h1 className="text-4xl font-bold tracking-tight text-gray-900">
  Heading
</h1>
<p className="text-base text-gray-600 leading-relaxed">
  Body text with good readability.
</p>
```

### Step 2: Responsive Design

```tsx
// Mobile-first breakpoints: sm(640px), md(768px), lg(1024px), xl(1280px), 2xl(1536px)
<div className="
  text-sm          // Default (mobile)
  sm:text-base     // >= 640px
  md:text-lg       // >= 768px
  lg:text-xl       // >= 1024px
">
  Responsive text
</div>

// Responsive grid
<div className="
  grid
  grid-cols-1
  sm:grid-cols-2
  lg:grid-cols-4
  gap-4
">
  {items.map(item => <Card key={item.id} {...item} />)}
</div>

// Hide/show at breakpoints
<nav className="hidden md:flex">Desktop nav</nav>
<button className="md:hidden">Mobile menu</button>
```

### Step 3: Dark Mode

```tsx
// Enable dark mode in config: darkMode: 'class'

// Toggle dark class on html element
<button onClick={() => document.documentElement.classList.toggle('dark')}>
  Toggle Dark Mode
</button>

// Component with dark mode variants
<div className="
  bg-white dark:bg-gray-900
  text-gray-900 dark:text-gray-100
  border border-gray-200 dark:border-gray-700
  shadow-lg dark:shadow-gray-900/50
">
  Dark mode aware card
</div>

// Dark mode system preference
function useDarkMode() {
  useEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
  }, []);
}
```

### Step 4: Component Patterns

```tsx
// Button variants using conditional classes
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const buttonStyles = {
  base: 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2',
  variant: {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500',
    secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-500',
    outline: 'border-2 border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-500',
  },
  size: {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  },
};

function Button({ variant = 'primary', size = 'md', children }: ButtonProps) {
  return (
    <button
      className={`
        ${buttonStyles.base}
        ${buttonStyles.variant[variant]}
        ${buttonStyles.size[size]}
      `}
    >
      {children}
    </button>
  );
}

// Card component
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`
        bg-white dark:bg-gray-800
        rounded-xl
        shadow-sm hover:shadow-md
        border border-gray-200 dark:border-gray-700
        transition-shadow duration-200
        ${className}
      `}
    >
      {children}
    </div>
  );
}
```

### Step 5: State and Interactive Styles

```tsx
// Hover, focus, active states
<button className="
  bg-blue-500
  hover:bg-blue-600
  focus:ring-2 focus:ring-blue-300 focus:outline-none
  active:bg-blue-700
  disabled:opacity-50 disabled:cursor-not-allowed
  transition-colors
">
  Interactive Button
</button>

// Group hover (parent hover affects children)
<div className="group cursor-pointer">
  <h3 className="group-hover:text-blue-600 transition-colors">
    Title changes on card hover
  </h3>
  <p className="text-gray-500 group-hover:text-gray-700">
    Description also changes
  </p>
</div>

// Peer states (sibling relationships)
<div>
  <input type="checkbox" className="peer sr-only" id="toggle" />
  <label htmlFor="toggle" className="cursor-pointer">Toggle</label>
  <div className="hidden peer-checked:block">
    Shown when checkbox is checked
  </div>
</div>
```

---

## Examples

### Example: Complete Card Component

```tsx
interface ProductCardProps {
  image: string;
  title: string;
  price: number;
  rating: number;
  inStock: boolean;
}

function ProductCard({ image, title, price, rating, inStock }: ProductCardProps) {
  return (
    <article className="
      group
      bg-white dark:bg-gray-800
      rounded-xl
      overflow-hidden
      shadow-sm hover:shadow-lg
      border border-gray-200 dark:border-gray-700
      transition-all duration-300
    ">
      <div className="relative overflow-hidden aspect-square">
        <img
          src={image}
          alt={title}
          className="
            w-full h-full
            object-cover
            group-hover:scale-105
            transition-transform duration-300
          "
        />
        {!inStock && (
          <div className="
            absolute inset-0
            bg-black/50
            flex items-center justify-center
          ">
            <span className="text-white font-medium">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-2">
        <h3 className="
          text-lg font-semibold
          text-gray-900 dark:text-gray-100
          group-hover:text-primary-600
          transition-colors
          line-clamp-2
        ">
          {title}
        </h3>

        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <span
              key={i}
              className={i < rating ? 'text-yellow-400' : 'text-gray-300'}
            >
              ★
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
            ${price.toFixed(2)}
          </span>
          <button
            disabled={!inStock}
            className="
              px-4 py-2
              bg-primary-600 hover:bg-primary-700
              text-white text-sm font-medium
              rounded-lg
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            "
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
```

---

## Best Practices

### 1. Use Design Tokens

Extend theme instead of arbitrary values:

```javascript
// tailwind.config.js
theme: {
  extend: {
    spacing: {
      '18': '4.5rem',
    },
    colors: {
      brand: '#5B21B6',
    },
  },
}
```

### 2. Extract Component Classes

For repeated patterns, use `@apply` in CSS or create component files:

```css
/* styles/components.css */
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700;
  }
}
```

### 3. Use clsx/cn for Conditional Classes

```bash
npm install clsx tailwind-merge
```

```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage
<div className={cn(
  'p-4 rounded',
  isActive && 'bg-blue-500',
  className
)} />
```

---

## Success Criteria

- [ ] Responsive design works across breakpoints
- [ ] Dark mode implemented correctly
- [ ] Component styles are consistent
- [ ] No unused CSS in production bundle

---

## References

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Tailwind UI](https://tailwindui.com)
