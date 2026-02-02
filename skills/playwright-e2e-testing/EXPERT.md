---
name: playwright-e2e-testing
description: End-to-end testing with Playwright for cross-browser automation. Covers page interactions, selectors, assertions, network mocking, and CI integration. Use when testing full user flows, browser automation, or cross-browser compatibility.
---

# Extended: Writing Resilient Browser Tests

This skill extends [playwright-e2e-testing](../playwright-e2e-testing/SKILL.md) with patterns for reliable, maintainable E2E tests.

## Resilient Selector Strategies

### Prefer Test IDs

```typescript
// Component
<button data-testid="submit-form">Submit</button>

// Test - most reliable
await page.getByTestId('submit-form').click();

// Fallback hierarchy:
// 1. data-testid (best)
// 2. Accessible role + name
// 3. Text content
// 4. CSS selectors (least reliable)
```

### Use Accessible Locators

```typescript
// Good: Uses accessibility tree
await page.getByRole('button', { name: 'Submit' }).click();
await page.getByRole('textbox', { name: 'Email' }).fill('user@example.com');
await page.getByRole('checkbox', { name: 'Accept terms' }).check();

// Good: User-facing text
await page.getByText('Welcome back').isVisible();
await page.getByLabel('Password').fill('secret123');
await page.getByPlaceholder('Search...').fill('query');
```

### Avoid Fragile Selectors

```typescript
// BAD: Depends on DOM structure
await page.locator('div > div > span:nth-child(2)').click();
await page.locator('.MuiButton-root').click();

// BAD: Generated class names
await page.locator('.styles__Container-sc-1234').click();

// GOOD: Semantic and stable
await page.getByRole('navigation').getByRole('link', { name: 'Home' }).click();
```

## Waiting Strategies

### Auto-Waiting Best Practices

```typescript
// Playwright auto-waits for most actions
await page.getByRole('button', { name: 'Submit' }).click();
// ^ Automatically waits for button to be visible, enabled, stable

// Explicit waits when needed
await page.waitForURL('**/dashboard');
await page.waitForResponse('/api/users');
await expect(page.getByText('Success')).toBeVisible();

// Wait for network idle (careful with polling)
await page.waitForLoadState('networkidle');
```

### Avoid Fixed Timeouts

```typescript
// BAD: Flaky and slow
await page.click('#submit');
await page.waitForTimeout(2000);  // Don't do this
await page.click('#next');

// GOOD: Wait for specific condition
await page.click('#submit');
await page.waitForResponse(resp => 
  resp.url().includes('/api/submit') && resp.status() === 200
);
await page.click('#next');
```

## Page Object Model

### Base Page Class

```typescript
// pages/base.page.ts
export abstract class BasePage {
  constructor(protected page: Page) {}

  async navigate() {
    await this.page.goto(this.url);
    await this.waitForReady();
  }

  abstract get url(): string;
  abstract waitForReady(): Promise<void>;

  async takeScreenshot(name: string) {
    await this.page.screenshot({ 
      path: `screenshots/${name}.png`,
      fullPage: true 
    });
  }
}
```

### Specific Page Implementation

```typescript
// pages/login.page.ts
export class LoginPage extends BasePage {
  get url() { return '/login'; }

  // Locators as properties
  get emailInput() { return this.page.getByLabel('Email'); }
  get passwordInput() { return this.page.getByLabel('Password'); }
  get submitButton() { return this.page.getByRole('button', { name: 'Sign in' }); }
  get errorMessage() { return this.page.getByRole('alert'); }

  async waitForReady() {
    await expect(this.emailInput).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async expectError(message: string) {
    await expect(this.errorMessage).toContainText(message);
  }
}

// test
test('login with invalid credentials', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login('invalid@example.com', 'wrongpassword');
  await loginPage.expectError('Invalid credentials');
});
```

## Test Data Management

### Test Fixtures

```typescript
// fixtures.ts
import { test as base } from '@playwright/test';

type TestFixtures = {
  authenticatedPage: Page;
  testUser: { email: string; password: string };
};

export const test = base.extend<TestFixtures>({
  testUser: async ({}, use) => {
    // Create test user via API
    const user = await createTestUser();
    await use(user);
    // Cleanup after test
    await deleteTestUser(user.id);
  },

  authenticatedPage: async ({ page, testUser }, use) => {
    // Login before test
    await page.goto('/login');
    await page.getByLabel('Email').fill(testUser.email);
    await page.getByLabel('Password').fill(testUser.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('/dashboard');
    
    await use(page);
  }
});

// Use in tests
test('authenticated user can view dashboard', async ({ authenticatedPage }) => {
  await expect(authenticatedPage.getByRole('heading', { name: 'Dashboard' }))
    .toBeVisible();
});
```

## Debugging Flaky Tests

### Trace on Failure

```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  retries: process.env.CI ? 2 : 0
});
```

### Debug Mode

```bash
# Debug with Playwright Inspector
PWDEBUG=1 npx playwright test --project=chromium specific.spec.ts

# Run with headed browser
npx playwright test --headed

# Step through with UI mode
npx playwright test --ui
```

### Isolation

```typescript
// Each test should be independent
test.beforeEach(async ({ page }) => {
  // Fresh state for each test
  await page.context().clearCookies();
  await page.goto('/');
});

// Avoid shared state between tests
// BAD:
let sharedUser: User;
test('test 1', () => { sharedUser = createUser(); });
test('test 2', () => { /* depends on sharedUser from test 1 */ });

// GOOD: Use fixtures
test('test 1', ({ testUser }) => { /* isolated user */ });
test('test 2', ({ testUser }) => { /* different isolated user */ });
```

## Best Practices Checklist

- [ ] Use data-testid for critical elements
- [ ] Prefer accessible locators
- [ ] Never use waitForTimeout
- [ ] Implement Page Object Model
- [ ] Create test fixtures for setup/teardown
- [ ] Run tests in isolation
- [ ] Enable tracing for debugging
- [ ] Retry flaky tests in CI (with investigation)
- [ ] Run on multiple browsers
- [ ] Mock external APIs

## References

- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Page Object Model](https://playwright.dev/docs/pom)
