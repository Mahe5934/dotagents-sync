---
name: playwright-component-testing
description: Component testing with Playwright for testing UI components in isolation. Covers mounting components, props testing, event handling, and visual testing. Use when testing React/Vue/Svelte components without full browser context.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Playwright 1.40+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: playwright
  category: testing
  runtime: nodejs
  platform: multi
  tags: [playwright, component-testing, react, vue, svelte]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Playwright Component Testing

## When to use this skill

Use this skill for testing UI components in isolation using Playwright's component testing.

**Primary Use Cases:**
- Testing components in real browser environment
- Visual component testing
- Component interaction testing
- Props and state validation
- Accessibility testing of components

**Trigger Keywords:**
component test, playwright ct, mount component, component isolation, visual testing

**Related Skills:**
- `playwright-e2e-testing` - Full E2E testing
- `testing-library-patterns` - Testing Library approach
- `vitest-unit-testing` - Unit tests

---

## Prerequisites

```bash
npm install --save-dev @playwright/experimental-ct-react
# Or for Vue:
npm install --save-dev @playwright/experimental-ct-vue
npx playwright install
```

---

## Instructions

### Step 1: Configure Component Testing

```typescript
// playwright-ct.config.ts
import { defineConfig, devices } from '@playwright/experimental-ct-react';

export default defineConfig({
  testDir: './src',
  testMatch: '**/*.ct.tsx',
  snapshotDir: './__snapshots__',
  use: {
    ctPort: 3100,
    ctViteConfig: {
      resolve: {
        alias: { '@': './src' },
      },
    },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

### Step 2: Write Component Tests

```typescript
// src/components/Button.ct.tsx
import { test, expect } from '@playwright/experimental-ct-react';
import { Button } from './Button';

test.describe('Button Component', () => {
  test('renders with text', async ({ mount }) => {
    const component = await mount(<Button>Click me</Button>);
    await expect(component).toContainText('Click me');
  });

  test('applies variant styles', async ({ mount }) => {
    const component = await mount(<Button variant="primary">Primary</Button>);
    await expect(component).toHaveClass(/primary/);
  });

  test('handles click events', async ({ mount }) => {
    let clicked = false;
    const component = await mount(
      <Button onClick={() => { clicked = true; }}>Click</Button>
    );

    await component.click();
    expect(clicked).toBe(true);
  });

  test('can be disabled', async ({ mount }) => {
    const component = await mount(<Button disabled>Disabled</Button>);
    await expect(component).toBeDisabled();
  });
});
```

### Step 3: Test with Props and State

```typescript
// src/components/Counter.ct.tsx
import { test, expect } from '@playwright/experimental-ct-react';
import { Counter } from './Counter';

test.describe('Counter Component', () => {
  test('displays initial count', async ({ mount }) => {
    const component = await mount(<Counter initialCount={5} />);
    await expect(component.getByTestId('count')).toHaveText('5');
  });

  test('increments on click', async ({ mount }) => {
    const component = await mount(<Counter initialCount={0} />);

    await component.getByRole('button', { name: 'Increment' }).click();
    await expect(component.getByTestId('count')).toHaveText('1');

    await component.getByRole('button', { name: 'Increment' }).click();
    await expect(component.getByTestId('count')).toHaveText('2');
  });

  test('respects max limit', async ({ mount }) => {
    const component = await mount(<Counter initialCount={9} max={10} />);

    await component.getByRole('button', { name: 'Increment' }).click();
    await expect(component.getByTestId('count')).toHaveText('10');

    await component.getByRole('button', { name: 'Increment' }).click();
    await expect(component.getByTestId('count')).toHaveText('10');
  });
});
```

### Step 4: Visual Snapshot Testing

```typescript
test('matches visual snapshot', async ({ mount }) => {
  const component = await mount(
    <Button variant="primary" size="large">
      Submit
    </Button>
  );

  await expect(component).toHaveScreenshot('button-primary-large.png');
});

test('matches snapshot in different states', async ({ mount }) => {
  const component = await mount(<Button>Hover me</Button>);

  // Default state
  await expect(component).toHaveScreenshot('button-default.png');

  // Hover state
  await component.hover();
  await expect(component).toHaveScreenshot('button-hover.png');

  // Focus state
  await component.focus();
  await expect(component).toHaveScreenshot('button-focus.png');
});
```

---

## Examples

### Example 1: Form Component Testing

```typescript
// src/components/LoginForm.ct.tsx
import { test, expect } from '@playwright/experimental-ct-react';
import { LoginForm } from './LoginForm';

test.describe('LoginForm Component', () => {
  test('submits form data', async ({ mount }) => {
    let submittedData: { email: string; password: string } | null = null;

    const component = await mount(
      <LoginForm
        onSubmit={(data) => { submittedData = data; }}
      />
    );

    await component.getByLabel('Email').fill('user@example.com');
    await component.getByLabel('Password').fill('password123');
    await component.getByRole('button', { name: 'Login' }).click();

    expect(submittedData).toEqual({
      email: 'user@example.com',
      password: 'password123',
    });
  });

  test('shows validation errors', async ({ mount }) => {
    const component = await mount(<LoginForm onSubmit={() => {}} />);

    await component.getByRole('button', { name: 'Login' }).click();

    await expect(component.getByText('Email is required')).toBeVisible();
    await expect(component.getByText('Password is required')).toBeVisible();
  });
});
```

### Example 2: Testing with Context Providers

```typescript
import { test, expect } from '@playwright/experimental-ct-react';
import { ThemeProvider } from './ThemeContext';
import { ThemedButton } from './ThemedButton';

test('renders with theme context', async ({ mount }) => {
  const component = await mount(
    <ThemeProvider theme="dark">
      <ThemedButton>Dark Button</ThemedButton>
    </ThemeProvider>
  );

  await expect(component).toHaveClass(/dark-theme/);
});
```

---

## Edge Cases

### Case 1: Async Component Loading

```typescript
test('handles async content', async ({ mount }) => {
  const component = await mount(<AsyncDataComponent />);

  // Wait for loading to complete
  await expect(component.getByText('Loading...')).toBeHidden();
  await expect(component.getByTestId('data')).toBeVisible();
});
```

### Case 2: Portal Components

```typescript
test('tests modal portals', async ({ mount, page }) => {
  const component = await mount(<ModalTrigger />);

  await component.getByRole('button', { name: 'Open Modal' }).click();

  // Modal renders in portal, query the page
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});
```

---

## Troubleshooting

### Issue: Component not rendering

**Solution:** Check Vite config and ensure imports resolve correctly.

### Issue: CSS not loading

**Solution:** Configure ctViteConfig with proper CSS handling:
```typescript
ctViteConfig: {
  css: { modules: { localsConvention: 'camelCase' } },
}
```

---

## Best Practices

1. **Test behavior, not implementation**: Focus on user interactions
2. **Use visual snapshots sparingly**: Only for critical visual components
3. **Provide context providers**: Wrap components that need context
4. **Isolate components**: Test one component per file
5. **Test accessibility**: Include a11y checks

---

## Success Criteria

- [ ] All component tests pass
- [ ] Visual snapshots match expected
- [ ] Tests run in under 30 seconds
- [ ] No flaky tests
- [ ] Coverage of all component states

---

## References

- [Playwright Component Testing](https://playwright.dev/docs/test-components)
- [Playwright React](https://playwright.dev/docs/test-components#react)
- [Visual Comparisons](https://playwright.dev/docs/test-snapshots)
