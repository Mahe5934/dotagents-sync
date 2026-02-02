---
name: jsdoc-standard-docs
description: Ensure high-quality inline documentation using JSDoc standards. Covers function documentation, type annotations, examples, and documentation generation. Use when establishing documentation standards or improving code discoverability.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, TypeScript optional.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: javascript
  category: meta
  runtime: multi
  platform: multi
  tags: [jsdoc, documentation, comments, typedoc, api-docs, inline-docs]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# JSDoc Standard Documentation

## When to use this skill

**Primary Use Case**: Creating comprehensive inline documentation using JSDoc standards for better code understanding, IDE support, and API documentation generation.

**Trigger Keywords**: JSDoc, documentation, code comments, typedoc, API docs, function documentation, inline docs, @param, @returns

**Applicable Situations**:
- Documenting public APIs
- Adding types to JavaScript files
- Generating documentation websites
- Improving IDE intellisense
- Onboarding new developers

**Related Skills**: typescript-strict-types, api-error-handling-standards, pr-reviewer-checklist

**When NOT to use**: For self-explanatory code (over-documentation). For internal implementation details that change frequently.

## Prerequisites

### Required Tools
- Node.js (18.0.0 or higher)
- IDE with JSDoc support (VS Code, WebStorm)

### Optional Packages
```bash
# For documentation generation
npm install -D typedoc
npm install -D jsdoc
npm install -D better-docs  # JSDoc theme

# For JSDoc linting
npm install -D eslint-plugin-jsdoc
```

### Prior Knowledge
- JavaScript/TypeScript basics
- Understanding of function signatures
- Basic Markdown syntax

## Instructions

### Step 1: Understand Core JSDoc Tags

Learn the essential tags for documenting code.

```javascript
/**
 * Calculates the total price including tax and optional discount.
 * 
 * @param {number} subtotal - The price before tax
 * @param {number} taxRate - Tax rate as decimal (e.g., 0.08 for 8%)
 * @param {Object} [options] - Optional configuration
 * @param {number} [options.discount=0] - Discount amount to apply
 * @param {string} [options.currency='USD'] - Currency code
 * @returns {Object} The calculated totals
 * @returns {number} return.subtotal - Original subtotal
 * @returns {number} return.tax - Calculated tax amount
 * @returns {number} return.discount - Applied discount
 * @returns {number} return.total - Final total
 * @throws {TypeError} If subtotal is not a positive number
 * @example
 * // Basic usage
 * const result = calculateTotal(100, 0.08);
 * console.log(result.total); // 108
 * 
 * @example
 * // With discount
 * const result = calculateTotal(100, 0.08, { discount: 10 });
 * console.log(result.total); // 98
 */
function calculateTotal(subtotal, taxRate, options = {}) {
  if (typeof subtotal !== 'number' || subtotal < 0) {
    throw new TypeError('Subtotal must be a positive number');
  }
  
  const { discount = 0, currency = 'USD' } = options;
  const tax = subtotal * taxRate;
  const total = subtotal + tax - discount;
  
  return { subtotal, tax, discount, total };
}
```

### Step 2: Document Types and Interfaces

Define complex types for better type checking.

```typescript
/**
 * User profile information.
 * @typedef {Object} UserProfile
 * @property {string} id - Unique user identifier
 * @property {string} email - User's email address
 * @property {string} [displayName] - Optional display name
 * @property {UserRole} role - User's role in the system
 * @property {Date} createdAt - Account creation timestamp
 * @property {UserPreferences} preferences - User preferences
 */

/**
 * User role enumeration.
 * @typedef {'admin' | 'editor' | 'viewer'} UserRole
 */

/**
 * User preferences configuration.
 * @typedef {Object} UserPreferences
 * @property {boolean} darkMode - Whether dark mode is enabled
 * @property {string} locale - Preferred locale (e.g., 'en-US')
 * @property {NotificationSettings} notifications - Notification preferences
 */

/**
 * Notification settings.
 * @typedef {Object} NotificationSettings
 * @property {boolean} email - Email notifications enabled
 * @property {boolean} push - Push notifications enabled
 * @property {boolean} sms - SMS notifications enabled
 */

/**
 * Retrieves a user profile by ID.
 * 
 * @async
 * @param {string} userId - The user's unique identifier
 * @returns {Promise<UserProfile>} The user's profile
 * @throws {NotFoundError} If user does not exist
 * @throws {AuthenticationError} If not authenticated
 */
async function getUserProfile(userId) {
  // Implementation
}
```

### Step 3: Document Classes and Methods

Comprehensive class documentation.

```typescript
/**
 * Manages shopping cart operations.
 * 
 * @class
 * @example
 * const cart = new ShoppingCart('user_123');
 * await cart.addItem({ productId: 'prod_1', quantity: 2 });
 * const total = cart.getTotal();
 */
class ShoppingCart {
  /**
   * Creates a new shopping cart instance.
   * 
   * @constructor
   * @param {string} userId - The cart owner's user ID
   * @param {CartOptions} [options] - Cart configuration options
   */
  constructor(userId, options = {}) {
    /**
     * The cart owner's user ID.
     * @type {string}
     * @readonly
     */
    this.userId = userId;
    
    /**
     * Items currently in the cart.
     * @type {CartItem[]}
     * @private
     */
    this._items = [];
    
    /**
     * Cart configuration options.
     * @type {CartOptions}
     * @private
     */
    this._options = options;
  }
  
  /**
   * Adds an item to the cart.
   * 
   * @async
   * @param {AddItemRequest} request - The item to add
   * @returns {Promise<CartItem>} The added cart item
   * @throws {ValidationError} If quantity is invalid
   * @throws {ProductNotFoundError} If product doesn't exist
   * @fires ShoppingCart#itemAdded
   * @example
   * const item = await cart.addItem({
   *   productId: 'prod_123',
   *   quantity: 2,
   *   options: { size: 'L', color: 'blue' }
   * });
   */
  async addItem(request) {
    // Implementation
  }
  
  /**
   * Calculates the cart total.
   * 
   * @returns {CartTotal} The calculated totals
   * @see {@link ShoppingCart#addItem} for adding items
   * @see {@link calculateTotal} for calculation logic
   */
  getTotal() {
    // Implementation
  }
  
  /**
   * Item added event.
   * @event ShoppingCart#itemAdded
   * @type {Object}
   * @property {CartItem} item - The added item
   * @property {number} cartTotal - New cart total
   */
}
```

### Step 4: Configure Documentation Generation

Set up TypeDoc or JSDoc for generating documentation.

```javascript
// typedoc.json
{
  "entryPoints": ["src/index.ts"],
  "out": "docs",
  "exclude": ["**/*.test.ts", "**/node_modules/**"],
  "theme": "default",
  "name": "My API Documentation",
  "includeVersion": true,
  "excludePrivate": true,
  "excludeProtected": false,
  "hideGenerator": true,
  "readme": "README.md",
  "validation": {
    "notExported": true,
    "invalidLink": true,
    "notDocumented": false
  },
  "plugin": ["typedoc-plugin-markdown"]
}

// package.json scripts
{
  "scripts": {
    "docs": "typedoc",
    "docs:serve": "typedoc --watch --preserveWatchOutput"
  }
}
```

```javascript
// jsdoc.config.js (for JavaScript projects)
module.exports = {
  source: {
    include: ['src'],
    includePattern: '.+\\.js$',
    excludePattern: '(node_modules|test)'
  },
  opts: {
    destination: './docs',
    recurse: true,
    template: 'node_modules/better-docs'
  },
  plugins: ['plugins/markdown'],
  templates: {
    cleverLinks: true,
    monospaceLinks: true,
    default: {
      outputSourceFiles: true
    },
    'better-docs': {
      name: 'My API Documentation',
      navigation: [
        { label: 'GitHub', href: 'https://github.com/...' }
      ]
    }
  }
};
```

## Examples

### Example 1: React Component Documentation

**Scenario**: Documenting a React component with props.

```tsx
import { ReactNode, forwardRef } from 'react';

/**
 * Props for the Button component.
 */
interface ButtonProps {
  /**
   * Button content - text or elements.
   */
  children: ReactNode;
  
  /**
   * Visual variant of the button.
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  
  /**
   * Button size.
   * @default 'medium'
   */
  size?: 'small' | 'medium' | 'large';
  
  /**
   * Whether the button is in a loading state.
   * When true, the button is disabled and shows a spinner.
   * @default false
   */
  loading?: boolean;
  
  /**
   * Whether the button is disabled.
   * @default false
   */
  disabled?: boolean;
  
  /**
   * Full width button.
   * @default false
   */
  fullWidth?: boolean;
  
  /**
   * Click event handler.
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  
  /**
   * HTML button type attribute.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset';
}

/**
 * A customizable button component with multiple variants and states.
 * 
 * @component
 * @example
 * // Primary button
 * <Button onClick={handleClick}>Click me</Button>
 * 
 * @example
 * // Loading state
 * <Button loading disabled>Saving...</Button>
 * 
 * @example
 * // Danger variant
 * <Button variant="danger" onClick={handleDelete}>
 *   Delete Account
 * </Button>
 * 
 * @example
 * // With ref
 * const buttonRef = useRef<HTMLButtonElement>(null);
 * <Button ref={buttonRef}>Focusable</Button>
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      variant = 'primary',
      size = 'medium',
      loading = false,
      disabled = false,
      fullWidth = false,
      onClick,
      type = 'button',
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        onClick={onClick}
        className={cn(
          'button',
          `button--${variant}`,
          `button--${size}`,
          fullWidth && 'button--full-width',
          loading && 'button--loading'
        )}
        {...props}
      >
        {loading && <Spinner />}
        {children}
      </button>
    );
  }
);

export { Button, type ButtonProps };
```

### Example 2: API Module Documentation

**Scenario**: Documenting an API service module.

```typescript
/**
 * User management API client.
 * 
 * @module services/users
 * @description
 * Provides methods for user CRUD operations. All methods require
 * authentication except for `createUser`.
 * 
 * @example
 * import { userService } from '@/services/users';
 * 
 * // Get a user
 * const user = await userService.getById('user_123');
 * 
 * // Update a user
 * await userService.update('user_123', { displayName: 'New Name' });
 */

import { api } from './api-client';

/**
 * User creation request payload.
 */
interface CreateUserRequest {
  /** User's email address (must be unique) */
  email: string;
  /** User's password (min 8 characters) */
  password: string;
  /** Optional display name */
  displayName?: string;
}

/**
 * User update request payload.
 * All fields are optional - only provided fields will be updated.
 */
interface UpdateUserRequest {
  /** New display name */
  displayName?: string;
  /** New email address */
  email?: string;
  /** Update preferences */
  preferences?: Partial<UserPreferences>;
}

/**
 * Creates a new user account.
 * 
 * @async
 * @param {CreateUserRequest} data - User creation data
 * @returns {Promise<User>} The created user
 * @throws {ValidationError} If email is invalid or password too weak
 * @throws {ConflictError} If email already exists
 * 
 * @example
 * const user = await createUser({
 *   email: 'user@example.com',
 *   password: 'securePassword123',
 *   displayName: 'John Doe'
 * });
 */
export async function createUser(data: CreateUserRequest): Promise<User> {
  const response = await api.post('/users', data);
  return response.data;
}

/**
 * Retrieves a user by ID.
 * 
 * @async
 * @param {string} id - User ID
 * @returns {Promise<User>} The user
 * @throws {NotFoundError} If user doesn't exist
 * @throws {UnauthorizedError} If not authenticated
 * @see {@link listUsers} for listing all users
 */
export async function getById(id: string): Promise<User> {
  const response = await api.get(`/users/${id}`);
  return response.data;
}

/**
 * Updates a user's profile.
 * 
 * @async
 * @param {string} id - User ID
 * @param {UpdateUserRequest} data - Fields to update
 * @returns {Promise<User>} The updated user
 * @throws {NotFoundError} If user doesn't exist
 * @throws {ForbiddenError} If not authorized to update
 * 
 * @example
 * // Update display name only
 * await update('user_123', { displayName: 'Jane Doe' });
 * 
 * @example
 * // Update multiple fields
 * await update('user_123', {
 *   displayName: 'Jane Doe',
 *   preferences: { darkMode: true }
 * });
 */
export async function update(
  id: string,
  data: UpdateUserRequest
): Promise<User> {
  const response = await api.patch(`/users/${id}`, data);
  return response.data;
}

/**
 * User service object containing all user-related methods.
 * @namespace
 */
export const userService = {
  create: createUser,
  getById,
  update,
  delete: deleteUser,
  list: listUsers
} as const;
```

## Best Practices

### 1. Document the Why, Not the What

**Why**: Code shows what, docs explain why.

**How**:
```javascript
// BAD: Repeats what code does
/**
 * Adds 1 to the counter.
 */
function incrementCounter() { counter++; }

// GOOD: Explains purpose
/**
 * Increments the retry counter for the current request.
 * Used to track failed attempts before circuit breaker activates.
 */
function incrementRetryCounter() { retryCount++; }
```

### 2. Include Realistic Examples

**Why**: Examples are worth a thousand words.

**How**:
```javascript
/**
 * @example
 * // Basic usage with defaults
 * const result = formatCurrency(99.99);
 * // => "$99.99"
 * 
 * @example
 * // Euro formatting
 * const result = formatCurrency(99.99, { locale: 'de-DE', currency: 'EUR' });
 * // => "99,99 €"
 * 
 * @example
 * // Handling edge cases
 * formatCurrency(0); // => "$0.00"
 * formatCurrency(-50.5); // => "-$50.50"
 */
```

### 3. Keep Documentation Updated

**Why**: Outdated docs are worse than no docs.

**How**:
- Add docs check to code review
- Use eslint-plugin-jsdoc for validation
- Include @since tags for API additions

## Success Criteria

- [ ] All public APIs documented
- [ ] Examples provided for complex functions
- [ ] Types defined for parameters and returns
- [ ] Generated docs site works
- [ ] ESLint JSDoc rules passing

## References

### Official Documentation
- [JSDoc Reference](https://jsdoc.app/)
- [TypeDoc](https://typedoc.org/)
- [TSDoc](https://tsdoc.org/)

### Related Skills
- [typescript-strict-types](../typescript-strict-types/SKILL.md)
- [api-error-handling-standards](../api-error-handling-standards/SKILL.md)
