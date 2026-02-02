---
name: design-consistency-check
description: Meta-skill for validating design system consistency across components and pages. Covers visual audits, spacing verification, color palette adherence, and typography checks. Use when reviewing UI implementations or ensuring design system compliance.
license: Apache-2.0
compatibility: Designed for Claude Code. Applicable to all frontend projects.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: meta
  category: meta
  runtime: any
  platform: multi
  tags: [design-system, consistency, visual-audit, meta-skill, ui-review, quality]
allowed-tools: Read Write
---

# Design Consistency Check

## When to use this skill

Use this meta-skill when reviewing UI implementations for design system adherence, visual consistency, and component standardization across an application.

**Primary Use Cases:**
- Reviewing pull requests for UI changes
- Auditing existing components for consistency
- Validating new components against design system
- Ensuring accessible color contrast
- Checking responsive behavior

**Trigger Keywords:**
Design consistency, design system, visual audit, UI review, component library, style guide, spacing, typography, color palette

**Related Skills:**
- `tailwind-css-patterns` - Styling implementation
- `frontend-performance-optimization` - Performance checks
- `accessibility-audit` - Accessibility validation

---

## Consistency Checklist

### 1. Color Palette Verification

**Check for:**
- [ ] All colors from defined palette (no arbitrary hex values)
- [ ] Proper semantic color usage (error = red, success = green)
- [ ] Sufficient contrast ratios (WCAG AA minimum)
- [ ] Dark mode colors properly inverted

**Audit command:**
```bash
# Find arbitrary colors in Tailwind classes
grep -r "bg-\[#" src/
grep -r "text-\[#" src/
grep -r "border-\[#" src/

# Should return no results if design system is followed
```

**Fix example:**
```tsx
// BAD - arbitrary color
<div className="bg-[#5B21B6]">

// GOOD - design token
<div className="bg-primary-600">
```

---

### 2. Spacing Consistency

**Check for:**
- [ ] Consistent spacing scale (4px, 8px, 16px, 24px, 32px...)
- [ ] Uniform padding in similar components
- [ ] Consistent gaps in flex/grid layouts
- [ ] Proper vertical rhythm

**Common issues:**
```tsx
// INCONSISTENT - mixed spacing
<div className="p-3"> {/* 12px */}
<div className="p-4"> {/* 16px */}
<div className="p-5"> {/* 20px */}

// CONSISTENT - using scale
<div className="p-4"> {/* 16px */}
<div className="p-4">
<div className="p-4">
```

---

### 3. Typography Hierarchy

**Check for:**
- [ ] Consistent heading sizes (h1 > h2 > h3)
- [ ] Uniform body text sizing
- [ ] Proper font weights for emphasis
- [ ] Consistent line heights

**Verification:**
```tsx
// Define typography scale
const typography = {
  h1: 'text-4xl font-bold tracking-tight',
  h2: 'text-3xl font-semibold',
  h3: 'text-2xl font-semibold',
  h4: 'text-xl font-medium',
  body: 'text-base leading-relaxed',
  small: 'text-sm text-gray-600',
};

// Use consistently
<h1 className={typography.h1}>Page Title</h1>
<h2 className={typography.h2}>Section Title</h2>
```

---

### 4. Component Standardization

**Check for:**
- [ ] Buttons use consistent variants (primary, secondary, outline)
- [ ] Form inputs share common styling
- [ ] Cards have uniform padding and borders
- [ ] Icons are consistent size and style

**Component audit:**
```tsx
// Create variant definitions
const buttonVariants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700',
  secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
  outline: 'border-2 border-gray-300 hover:bg-gray-50',
};

// All buttons should use these variants
<Button variant="primary">Save</Button>
<Button variant="secondary">Cancel</Button>
```

---

### 5. Responsive Behavior

**Check for:**
- [ ] Components adapt at defined breakpoints
- [ ] No horizontal scroll on mobile
- [ ] Touch targets minimum 44x44px
- [ ] Text remains readable at all sizes

**Breakpoint checklist:**
- Mobile (< 640px): Single column, stacked layouts
- Tablet (640px-1024px): 2 columns where appropriate
- Desktop (> 1024px): Full layouts, sidebars visible

---

### 6. Interactive States

**Check for:**
- [ ] Hover states on all clickable elements
- [ ] Focus styles visible and accessible
- [ ] Active/pressed states defined
- [ ] Disabled states clearly indicated
- [ ] Loading states implemented

**State verification:**
```tsx
// Complete interactive states
<button className="
  bg-blue-600
  hover:bg-blue-700
  focus:ring-2 focus:ring-blue-300 focus:outline-none
  active:bg-blue-800
  disabled:opacity-50 disabled:cursor-not-allowed
">
```

---

## Audit Process

### Step 1: Automated Checks

```bash
# Check for style inconsistencies
npm run lint:css

# Verify design token usage
npx tailwindcss --content './src/**/*.tsx' --output unused.css

# Check accessibility
npx pa11y-ci
```

### Step 2: Visual Regression Testing

```tsx
// Use Playwright for visual comparisons
import { test, expect } from '@playwright/test';

test('homepage matches snapshot', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveScreenshot('homepage.png', {
    maxDiffPixelRatio: 0.01,
  });
});
```

### Step 3: Manual Review

1. Open application in multiple viewports
2. Tab through all interactive elements
3. Check hover/focus states
4. Verify color contrast with DevTools
5. Compare against design specifications

---

## Common Anti-Patterns

### 1. Magic Numbers
```tsx
// BAD
<div className="mt-[23px] p-[17px]">

// GOOD
<div className="mt-6 p-4">
```

### 2. Inconsistent Component Usage
```tsx
// BAD - different button styles
<button className="bg-blue-500 rounded">Save</button>
<button className="bg-blue-600 rounded-lg">Submit</button>

// GOOD - shared component
<Button variant="primary">Save</Button>
<Button variant="primary">Submit</Button>
```

### 3. Hard-coded Colors
```tsx
// BAD
<div style={{ color: '#333333' }}>

// GOOD
<div className="text-gray-900 dark:text-gray-100">
```

---

## Success Criteria

- [ ] All colors from design system palette
- [ ] Spacing follows 4px/8px grid
- [ ] Typography uses defined scale
- [ ] Interactive states complete on all clickables
- [ ] Responsive at all breakpoints
- [ ] No accessibility violations

---

## References

- [Design Systems 101](https://www.nngroup.com/articles/design-systems-101/)
- [Tailwind UI Patterns](https://tailwindui.com)
- [WCAG Contrast Checker](https://webaim.org/resources/contrastchecker/)
