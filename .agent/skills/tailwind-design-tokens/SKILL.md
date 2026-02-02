---
name: tailwind-design-tokens
description: Create and manage design tokens with Tailwind CSS. Covers custom theme configuration, color palettes, typography scales, spacing systems, and component variants. Use when establishing design systems, ensuring consistency, or extending Tailwind's default theme.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Tailwind CSS 3.4+, Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: tailwind
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [tailwind, design-tokens, theming, css, design-system, tokens]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Tailwind Design Tokens

## When to use this skill

Use this skill when establishing design tokens and theme configuration in Tailwind CSS.

**Primary Use Cases:**
- Creating custom color palettes
- Defining typography scales
- Establishing spacing systems
- Building dark mode themes
- Extending Tailwind's default configuration

**Trigger Keywords:**
design tokens, Tailwind theme, tailwind.config, custom colors, typography scale, spacing system, dark mode, CSS variables, design system

**Applicable Situations:**
- **Brand Colors**: Custom color palette with semantic naming
- **Typography**: Font families, sizes, and line heights
- **Spacing**: Consistent margin/padding scales
- **Shadows/Borders**: Elevation and border-radius tokens
- **Dark Mode**: Theme-aware design tokens

**Related Skills:**
- `tailwind-css-patterns` - Component styling
- `design-consistency-check` - Validation

**When NOT to use:**
- One-off styling (use utilities directly)
- When vanilla CSS variables suffice

---

## Prerequisites

### Required Packages

```bash
npm install tailwindcss@^3.4.0 postcss autoprefixer

# For design token management
npm install --save-dev tailwindcss-animate # Optional animations
```

### Setup

```bash
npx tailwindcss init -p
```

---

## Instructions

### Step 1: Define Color Tokens

```javascript
// tailwind.config.js
const colors = require('tailwindcss/colors');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand colors
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9', // Primary
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        
        // Semantic colors
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: 'var(--color-primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          foreground: 'var(--color-secondary-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--color-destructive)',
          foreground: 'var(--color-destructive-foreground)',
        },
        muted: {
          DEFAULT: 'var(--color-muted)',
          foreground: 'var(--color-muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-accent-foreground)',
        },
        
        // Surface colors
        background: 'var(--color-background)',
        foreground: 'var(--color-foreground)',
        card: 'var(--color-card)',
        border: 'var(--color-border)',
        input: 'var(--color-input)',
        ring: 'var(--color-ring)',
      },
    },
  },
};
```

### Step 2: CSS Variables for Theme Switching

```css
/* styles/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* Light theme */
    --color-background: 255 255 255; /* #ffffff */
    --color-foreground: 15 23 42; /* slate-900 */
    --color-card: 255 255 255;
    --color-border: 226 232 240; /* slate-200 */
    --color-input: 226 232 240;
    --color-ring: 14 165 233; /* brand-500 */
    
    --color-primary: 14 165 233; /* brand-500 */
    --color-primary-foreground: 255 255 255;
    
    --color-secondary: 241 245 249; /* slate-100 */
    --color-secondary-foreground: 15 23 42;
    
    --color-destructive: 239 68 68; /* red-500 */
    --color-destructive-foreground: 255 255 255;
    
    --color-muted: 241 245 249;
    --color-muted-foreground: 100 116 139; /* slate-500 */
    
    --color-accent: 241 245 249;
    --color-accent-foreground: 15 23 42;
    
    /* Spacing tokens */
    --spacing-page: 1.5rem;
    --spacing-section: 3rem;
    
    /* Border radius tokens */
    --radius-sm: 0.25rem;
    --radius-md: 0.375rem;
    --radius-lg: 0.5rem;
    --radius-xl: 0.75rem;
  }

  .dark {
    --color-background: 15 23 42; /* slate-900 */
    --color-foreground: 248 250 252; /* slate-50 */
    --color-card: 30 41 59; /* slate-800 */
    --color-border: 51 65 85; /* slate-700 */
    --color-input: 51 65 85;
    --color-ring: 56 189 248; /* brand-400 */
    
    --color-primary: 56 189 248;
    --color-primary-foreground: 15 23 42;
    
    --color-secondary: 30 41 59;
    --color-secondary-foreground: 248 250 252;
    
    --color-destructive: 239 68 68;
    --color-destructive-foreground: 255 255 255;
    
    --color-muted: 30 41 59;
    --color-muted-foreground: 148 163 184; /* slate-400 */
    
    --color-accent: 30 41 59;
    --color-accent-foreground: 248 250 252;
  }
}
```

### Step 3: Typography Scale

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Cal Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        // Custom type scale with line-height and letter-spacing
        'display': ['4rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline': ['2.5rem', { lineHeight: '1.2', letterSpacing: '-0.015em', fontWeight: '600' }],
        'title': ['1.5rem', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.6' }],
        'body': ['1rem', { lineHeight: '1.6' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5' }],
        'caption': ['0.75rem', { lineHeight: '1.4' }],
      },
    },
  },
};
```

### Step 4: Spacing and Layout Tokens

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      spacing: {
        // Named spacing
        'page': 'var(--spacing-page)',
        'section': 'var(--spacing-section)',
        
        // Extended scale
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      maxWidth: {
        'content': '65ch', // Optimal reading width
        'container': '1280px',
      },
      borderRadius: {
        'sm': 'var(--radius-sm)',
        'md': 'var(--radius-md)',
        'lg': 'var(--radius-lg)',
        'xl': 'var(--radius-xl)',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'DEFAULT': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        'inner': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
      },
    },
  },
};
```

### Step 5: Animation Tokens

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-down': {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'spin-slow': {
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
        'slide-down': 'slide-down 0.3s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
        'spin-slow': 'spin-slow 3s linear infinite',
      },
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'bounce': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
    },
  },
};
```

---

## Examples

### Example 1: Complete Design Token Configuration

```javascript
// tailwind.config.js
const defaultTheme = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '2rem',
        lg: '4rem',
        xl: '5rem',
      },
    },
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        border: 'hsl(var(--border))',
        ring: 'hsl(var(--ring))',
      },
      fontFamily: {
        sans: ['Inter var', ...defaultTheme.fontFamily.sans],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
};
```

### Example 2: Component Variants with Tokens

```tsx
// components/button.tsx
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  // Base styles using tokens
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button className={buttonVariants({ variant, size, className })} {...props} />
  );
}
```

---

## Edge Cases

### Case 1: Color Opacity with CSS Variables

**Handling:**
```css
/* Use RGB values without rgb() wrapper */
:root {
  --color-primary: 14 165 233;
}

/* In Tailwind config, use with opacity */
primary: 'rgb(var(--color-primary) / <alpha-value>)',

/* Now opacity modifiers work */
<div className="bg-primary/50">50% opacity</div>
```

### Case 2: Conflicting Token Names

**Handling:**
```javascript
// Use namespaced token names
colors: {
  'ui-primary': '#...',
  'ui-secondary': '#...',
  'text-primary': '#...',
  'text-secondary': '#...',
}
```

---

## Troubleshooting

### Issue 1: CSS Variables Not Working in Tailwind

**Cause**: Variables not in correct format for Tailwind

**Solution:** Use HSL or RGB format without wrapper:
```css
--color: 14 165 233; /* Not rgb(14, 165, 233) */
```

### Issue 2: Dark Mode Not Switching

**Cause**: Missing `darkMode: 'class'` in config

**Solution:**
```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  // ...
};
```

---

## Best Practices

### 1. Use Semantic Color Names

```javascript
// GOOD - semantic names
colors: {
  primary: '...',
  secondary: '...',
  destructive: '...',
}

// AVOID - implementation-specific
colors: {
  blue: '...',
  red: '...',
}
```

### 2. Define Tokens at Root Level

Keep all tokens in one place for easy maintenance.

### 3. Use CSS Variables for Theme Switching

Enables runtime theme changes without rebuilding CSS.

---

## Success Criteria

- [ ] Color tokens defined with semantic names
- [ ] CSS variables enable theme switching
- [ ] Typography scale is consistent
- [ ] Spacing tokens follow predictable scale
- [ ] Dark mode works correctly
- [ ] All tokens documented

---

## References

### Official Documentation
- [Tailwind Theme Configuration](https://tailwindcss.com/docs/theme)
- [Tailwind Custom Colors](https://tailwindcss.com/docs/customizing-colors)
- [Using CSS Variables](https://tailwindcss.com/docs/customizing-colors#using-css-variables)

### Related Skills
- [tailwind-css-patterns](../tailwind-css-patterns/SKILL.md)
- [design-consistency-check](../design-consistency-check/SKILL.md)
