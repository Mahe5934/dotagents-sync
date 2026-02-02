---
name: playwright-e2e-testing
description: End-to-end testing with Playwright for cross-browser automation. Covers page interactions, selectors, assertions, network mocking, and CI integration. Use when testing full user flows, browser automation, or cross-browser compatibility.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Playwright 1.40+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: playwright
  category: testing
  runtime: nodejs
  platform: multi
  tags: [playwright, e2e, browser-testing, automation, cross-browser]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Playwright E2E Testing

## When to use this skill

Use this skill for end-to-end browser testing across Chromium, Firefox, and WebKit.

**Primary Use Cases:**
- Full user journey testing
- Cross-browser compatibility testing
- Visual regression testing
- Form submission and navigation flows
- Authentication flow testing

**Trigger Keywords:**
playwright, e2e test, end-to-end, browser test, page object, locator, cross-browser

**Related Skills:**
- `playwright-component-testing` - Component isolation testing
- `e2e-ci-integration` - CI pipeline integration
- `msw-api-mocking` - API mocking strategies

---

## Prerequisites

```bash
npm init playwright@latest
# Or manually:
npm install --save-dev @playwright/test
npx playwright install
```

---

## Instructions

### Step 1: Configure Playwright

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html'], ['list']],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### Step 2: Write E2E Tests

```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('user can log in', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill('user@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill('wrong@example.com');
    await page.getByLabel('Password').fill('wrongpass');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Invalid credentials')).toBeVisible();
    await expect(page).toHaveURL('/login');
  });
});
```

### Step 3: Use Page Object Model

```typescript
// e2e/pages/LoginPage.ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
```

```typescript
// e2e/login.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

test('login with page object', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('user@example.com', 'password123');
  await expect(page).toHaveURL('/dashboard');
});
```

### Step 4: Mock Network Requests

```typescript
test('handles API errors gracefully', async ({ page }) => {
  await page.route('**/api/users', (route) => {
    route.fulfill({
      status: 500,
      body: JSON.stringify({ error: 'Server error' }),
    });
  });

  await page.goto('/users');
  await expect(page.getByText('Failed to load users')).toBeVisible();
});

test('mocks successful API response', async ({ page }) => {
  await page.route('**/api/products', (route) => {
    route.fulfill({
      status: 200,
      body: JSON.stringify({
        products: [
          { id: 1, name: 'Product 1', price: 99 },
          { id: 2, name: 'Product 2', price: 149 },
        ],
      }),
    });
  });

  await page.goto('/products');
  await expect(page.getByText('Product 1')).toBeVisible();
});
```

---

## Examples

### Example 1: Complete User Flow

```typescript
test('user can complete checkout', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Add to cart
  await page.goto('/products');
  await page.getByTestId('product-1').getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  // Checkout
  await page.goto('/checkout');
  await page.getByLabel('Card number').fill('4242424242424242');
  await page.getByLabel('Expiry').fill('12/25');
  await page.getByLabel('CVV').fill('123');
  await page.getByRole('button', { name: 'Pay now' }).click();

  // Confirmation
  await expect(page).toHaveURL(/\/order\/[a-z0-9]+/);
  await expect(page.getByText('Order confirmed')).toBeVisible();
});
```

### Example 2: Visual Comparison

```typescript
test('homepage matches screenshot', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveScreenshot('homepage.png', {
    maxDiffPixelRatio: 0.01,
  });
});
```

---

## Edge Cases

### Case 1: Waiting for Elements

```typescript
// Wait for element to be visible
await page.getByText('Loading').waitFor({ state: 'hidden' });
await expect(page.getByTestId('content')).toBeVisible();

// Wait for network idle
await page.goto('/data', { waitUntil: 'networkidle' });
```

### Case 2: Handle Alerts

```typescript
page.on('dialog', async (dialog) => {
  expect(dialog.message()).toBe('Are you sure?');
  await dialog.accept();
});

await page.getByRole('button', { name: 'Delete' }).click();
```

---

## Troubleshooting

### Issue: Element not found

**Solution:** Use more specific locators or wait for element:
```typescript
await page.getByRole('button', { name: 'Submit' }).waitFor();
```

### Issue: Tests flaky in CI

**Solution:** Add retries and increase timeouts:
```typescript
test.setTimeout(60000);
retries: 2,
```

---

## Best Practices

1. **Use role-based locators**: `getByRole`, `getByLabel` over CSS selectors
2. **Implement Page Objects**: Encapsulate page interactions
3. **Run in parallel**: Use `fullyParallel: true`
4. **Capture traces on failure**: Debug flaky tests
5. **Mock external APIs**: Isolate from third-party services

---

## Success Criteria

- [ ] Tests pass across all browsers
- [ ] No flaky tests
- [ ] CI pipeline completes under 10 minutes
- [ ] Screenshots/traces captured on failure
- [ ] Critical user flows covered

---

## References

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Playwright Locators](https://playwright.dev/docs/locators)
