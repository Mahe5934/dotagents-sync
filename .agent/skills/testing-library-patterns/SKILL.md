---
name: testing-library-patterns
description: React Testing Library patterns for user-centric component testing. Covers queries, user events, async testing, and accessibility testing. Use when testing React components with focus on user behavior and accessibility.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, @testing-library/react 14+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: testing-library
  category: testing
  runtime: nodejs
  platform: multi
  tags: [testing-library, react, accessibility, user-events, component-testing]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Testing Library Patterns

## When to use this skill

Use React Testing Library for testing components the way users interact with them.

**Primary Use Cases:**
- Testing React component behavior
- Accessibility testing
- Form interaction testing
- Async state testing
- User event simulation

**Trigger Keywords:**
testing library, react testing library, getByRole, userEvent, screen, render, accessibility testing

**Related Skills:**
- `vitest-unit-testing` - Test runner integration
- `msw-api-mocking` - API mocking
- `playwright-component-testing` - Browser component testing

---

## Prerequisites

```bash
npm install --save-dev @testing-library/react@^14.2.0
npm install --save-dev @testing-library/user-event@^14.5.0
npm install --save-dev @testing-library/jest-dom@^6.4.0
npm install --save-dev jsdom@^24.0.0
```

---

## Instructions

### Step 1: Configure Testing Environment

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
```

```typescript
// src/test/setup.ts
import '@testing-library/jest-dom/vitest';
```

### Step 2: Use Query Priority

```typescript
// src/components/Form.test.tsx
import { render, screen } from '@testing-library/react';
import { Form } from './Form';

describe('Form', () => {
  it('uses accessible queries', () => {
    render(<Form />);

    // Priority 1: Accessible to everyone
    screen.getByRole('button', { name: 'Submit' });
    screen.getByRole('textbox', { name: 'Email' });
    screen.getByRole('checkbox', { name: 'Remember me' });

    // Priority 2: Semantic queries
    screen.getByLabelText('Password');
    screen.getByPlaceholderText('Enter your email');
    screen.getByText('Welcome');

    // Priority 3: Test IDs (last resort)
    screen.getByTestId('custom-element');
  });
});
```

### Step 3: Simulate User Events

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  it('submits form with user data', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<LoginForm onSubmit={onSubmit} />);

    // Type in inputs
    await user.type(screen.getByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    // Click submit
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'password123',
    });
  });

  it('shows validation error', async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={() => {}} />);

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });
});
```

### Step 4: Test Async Behavior

```typescript
import { render, screen, waitFor, waitForElementToBeRemoved } from '@testing-library/react';
import { UserProfile } from './UserProfile';

describe('UserProfile', () => {
  it('loads and displays user data', async () => {
    render(<UserProfile userId="123" />);

    // Loading state
    expect(screen.getByText('Loading...')).toBeInTheDocument();

    // Wait for loading to disappear
    await waitForElementToBeRemoved(() => screen.queryByText('Loading...'));

    // Data displayed
    expect(screen.getByRole('heading', { name: 'John Doe' })).toBeInTheDocument();
  });

  it('handles errors', async () => {
    render(<UserProfile userId="invalid" />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load user')).toBeInTheDocument();
    });
  });
});
```

### Step 5: Test Accessibility

```typescript
import { render, screen } from '@testing-library/react';
import { Nav } from './Nav';

describe('Nav Accessibility', () => {
  it('has accessible navigation', () => {
    render(<Nav />);

    // Navigation landmark
    expect(screen.getByRole('navigation')).toBeInTheDocument();

    // Links are accessible
    const links = screen.getAllByRole('link');
    links.forEach(link => {
      expect(link).toHaveAccessibleName();
    });
  });

  it('manages focus correctly', async () => {
    const user = userEvent.setup();
    render(<Modal isOpen={true} />);

    // Focus trapped in modal
    expect(screen.getByRole('dialog')).toHaveFocus();

    // Tab cycles within modal
    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  });
});
```

---

## Examples

### Example 1: Complex Form Testing

```typescript
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CheckoutForm } from './CheckoutForm';

describe('CheckoutForm', () => {
  it('completes checkout flow', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<CheckoutForm onComplete={onComplete} />);

    // Shipping info
    await user.type(screen.getByLabelText('Full name'), 'John Doe');
    await user.type(screen.getByLabelText('Address'), '123 Main St');
    await user.selectOptions(screen.getByLabelText('Country'), 'US');

    // Payment info
    await user.type(screen.getByLabelText('Card number'), '4242424242424242');
    await user.type(screen.getByLabelText('Expiry'), '12/25');
    await user.type(screen.getByLabelText('CVV'), '123');

    // Submit
    await user.click(screen.getByRole('button', { name: 'Pay now' }));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalled();
    });
  });
});
```

### Example 2: Testing with Context

```typescript
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from './ThemeContext';
import { ThemedButton } from './ThemedButton';

const renderWithTheme = (ui: React.ReactNode, theme = 'light') => {
  return render(
    <ThemeProvider theme={theme}>
      {ui}
    </ThemeProvider>
  );
};

describe('ThemedButton', () => {
  it('applies light theme styles', () => {
    renderWithTheme(<ThemedButton>Click me</ThemedButton>, 'light');
    expect(screen.getByRole('button')).toHaveClass('light-theme');
  });

  it('applies dark theme styles', () => {
    renderWithTheme(<ThemedButton>Click me</ThemedButton>, 'dark');
    expect(screen.getByRole('button')).toHaveClass('dark-theme');
  });
});
```

---

## Edge Cases

### Case 1: Finding Hidden Elements

```typescript
// Find elements hidden from accessibility tree
screen.getByRole('button', { hidden: true });
screen.getByText('Hidden text', { hidden: true });
```

### Case 2: Multiple Matches

```typescript
// Use within for scoped queries
const section = screen.getByRole('region', { name: 'User Info' });
within(section).getByRole('button', { name: 'Edit' });
```

---

## Troubleshooting

### Issue: Element not found

**Solution:** Use `screen.debug()` to see current DOM state. Check if element is async.

### Issue: userEvent not working

**Solution:** Ensure `userEvent.setup()` is called and use `await` on all actions.

---

## Best Practices

1. **Query by role first**: Most accessible and maintainable
2. **Use userEvent over fireEvent**: More realistic user simulation
3. **Avoid implementation details**: Don't query by class names
4. **Test behavior, not DOM**: Focus on what users see
5. **Use findBy for async**: `findByText` waits for element

---

## Success Criteria

- [ ] Tests use accessible queries
- [ ] User events properly awaited
- [ ] Async states tested
- [ ] No implementation detail queries
- [ ] Components pass accessibility checks

---

## References

- [Testing Library Docs](https://testing-library.com/docs/)
- [Query Priority](https://testing-library.com/docs/queries/about/#priority)
- [User Events](https://testing-library.com/docs/user-event/intro)
- [Common Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
