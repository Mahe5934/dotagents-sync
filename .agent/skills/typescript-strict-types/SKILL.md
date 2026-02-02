---
name: typescript-strict-types
description: Advanced TypeScript patterns for strict type safety. Covers avoiding any, advanced generics, branded types, discriminated unions, and template literal types. Use when building type-safe APIs, eliminating any usage, or implementing complex type inference.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, TypeScript 5.0+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: typescript
  category: frontend
  runtime: multi
  platform: multi
  tags: [typescript, types, generics, strict, type-safety, branded-types, any]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# TypeScript Strict Types

## When to use this skill

**Primary Use Case**: Eliminating `any` types and implementing advanced type patterns for maximum type safety and better developer experience.

**Trigger Keywords**: any type, unknown, type safety, generics, branded types, discriminated unions, template literals, type narrowing, type guards, infer keyword

**Applicable Situations**:
- Codebase has too many `any` types
- Need to enforce stricter type contracts
- Building public APIs or libraries
- Implementing complex generic utilities
- Type-safe event systems or state machines

**Related Skills**: typescript-advanced-patterns, zod-schema-validation, api-error-handling-standards

**When NOT to use**: For quick prototypes where type safety isn't critical. When interacting with truly dynamic data (use Zod for runtime validation instead).

## Prerequisites

### Required Tools
- Node.js (18.0.0 or higher)
- TypeScript (5.0.0 or higher)

### Required Packages
```bash
npm install -D typescript@^5.0.0
```

### tsconfig.json Requirements
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

### Prior Knowledge
- Basic TypeScript syntax
- Understanding of generics basics
- JavaScript ES6+ features

## Instructions

### Step 1: Enable Strict Mode and Eliminate any

Configure TypeScript for maximum strictness and systematically replace `any`.

```typescript
// tsconfig.json - maximum strictness
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "useUnknownInCatchVariables": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true
  }
}

// Replace any with specific types or unknown
// BAD: Using any
function parseJSON(json: string): any {
  return JSON.parse(json);
}

// GOOD: Using unknown + type guard
function parseJSON(json: string): unknown {
  return JSON.parse(json);
}

function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value &&
    typeof (value as User).id === 'string' &&
    typeof (value as User).name === 'string'
  );
}

const data = parseJSON(jsonString);
if (isUser(data)) {
  console.log(data.name); // Type-safe access
}
```

### Step 2: Use Discriminated Unions for State

Model exclusive states that can't exist simultaneously.

```typescript
// BAD: Boolean flags can be in impossible states
interface RequestStateBAD {
  loading: boolean;
  error: Error | null;
  data: User | null;
}
// Problem: loading=true AND data=User is possible but makes no sense

// GOOD: Discriminated union ensures valid states only
type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };

function UserProfile({ userId }: { userId: string }) {
  const [state, setState] = useState<RequestState<User>>({ status: 'idle' });

  // TypeScript narrows type based on status
  switch (state.status) {
    case 'idle':
      return <button onClick={fetch}>Load User</button>;
    case 'loading':
      return <Spinner />;
    case 'success':
      // state.data is User here (narrowed)
      return <Profile user={state.data} />;
    case 'error':
      // state.error is Error here (narrowed)
      return <ErrorMessage error={state.error} />;
  }
}

// Exhaustive check helper
function assertNever(x: never): never {
  throw new Error(`Unexpected value: ${x}`);
}

// Compiler error if you miss a case
switch (state.status) {
  case 'idle': return 'idle';
  case 'loading': return 'loading';
  case 'success': return 'success';
  // Missing 'error' case would cause:
  // default: return assertNever(state); // Error: Argument of type { status: 'error'... } is not assignable to never
}
```

### Step 3: Create Branded Types for Type-Safe IDs

Prevent mixing up IDs of different entities.

```typescript
// BAD: All IDs are just strings - easy to mix up
function getUser(userId: string): User { ... }
function getOrder(orderId: string): Order { ... }

getUser(orderId); // No error, but wrong!

// GOOD: Branded types prevent mixing
type UserId = string & { readonly __brand: 'UserId' };
type OrderId = string & { readonly __brand: 'OrderId' };

// Factory functions
function createUserId(id: string): UserId {
  return id as UserId;
}

function createOrderId(id: string): OrderId {
  return id as OrderId;
}

function getUser(userId: UserId): User { ... }
function getOrder(orderId: OrderId): Order { ... }

const userId = createUserId('user_123');
const orderId = createOrderId('order_456');

getUser(userId);  // OK
getUser(orderId); // Error: Argument of type 'OrderId' is not assignable to 'UserId'

// Generic branded type factory
declare const brand: unique symbol;
type Brand<T, B> = T & { readonly [brand]: B };

type Email = Brand<string, 'Email'>;
type Currency = Brand<number, 'Currency'>;
type Latitude = Brand<number, 'Latitude'>;
type Longitude = Brand<number, 'Longitude'>;
```

### Step 4: Master Generics with Constraints

Create flexible yet type-safe generic utilities.

```typescript
// Basic constraint
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { name: 'Alice', age: 30 };
getProperty(user, 'name'); // string
getProperty(user, 'age');  // number
getProperty(user, 'foo');  // Error: 'foo' is not in keyof User

// Multiple constraints
function merge<T extends object, U extends object>(a: T, b: U): T & U {
  return { ...a, ...b };
}

// Conditional types
type ExtractArrayType<T> = T extends (infer U)[] ? U : never;

type A = ExtractArrayType<string[]>;  // string
type B = ExtractArrayType<number[]>;  // number
type C = ExtractArrayType<string>;    // never

// Infer with mapped types
type FunctionReturnTypes<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => infer R ? R : never;
};

interface Service {
  getUser(): User;
  getOrders(): Order[];
  deleteUser(id: string): boolean;
}

type Returns = FunctionReturnTypes<Service>;
// { getUser: User; getOrders: Order[]; deleteUser: boolean }
```

## Examples

### Example 1: Type-Safe Event Emitter

**Scenario**: Building an event system with full type safety.

```typescript
type EventMap = Record<string, unknown[]>;

interface TypedEventEmitter<Events extends EventMap> {
  on<K extends keyof Events>(
    event: K,
    listener: (...args: Events[K]) => void
  ): void;
  
  off<K extends keyof Events>(
    event: K,
    listener: (...args: Events[K]) => void
  ): void;
  
  emit<K extends keyof Events>(event: K, ...args: Events[K]): void;
}

function createEventEmitter<Events extends EventMap>(): TypedEventEmitter<Events> {
  const listeners = new Map<keyof Events, Set<Function>>();

  return {
    on(event, listener) {
      if (!listeners.has(event)) {
        listeners.set(event, new Set());
      }
      listeners.get(event)!.add(listener);
    },

    off(event, listener) {
      listeners.get(event)?.delete(listener);
    },

    emit(event, ...args) {
      listeners.get(event)?.forEach(listener => listener(...args));
    }
  };
}

// Usage with full type safety
interface AppEvents {
  userLogin: [userId: string, timestamp: Date];
  userLogout: [userId: string];
  purchase: [orderId: string, amount: number, currency: string];
}

const emitter = createEventEmitter<AppEvents>();

// Fully typed - autocomplete works!
emitter.on('userLogin', (userId, timestamp) => {
  console.log(`User ${userId} logged in at ${timestamp}`);
});

emitter.emit('userLogin', 'user_123', new Date()); // OK
emitter.emit('userLogin', 'user_123'); // Error: Expected 2 arguments
emitter.emit('purchase', 'order_1', 99.99, 'USD'); // OK
emitter.emit('purchase', 'order_1', 'wrong'); // Error: string not assignable to number
```

**Explanation**: Generics with `keyof` and indexed access types ensure event names and their arguments are always correct.

### Example 2: Type-Safe API Client

**Scenario**: Creating an API client with typed routes and responses.

```typescript
// Define API schema
interface APIRoutes {
  '/users': {
    GET: { response: User[]; query: { limit?: number } };
    POST: { response: User; body: CreateUserRequest };
  };
  '/users/:id': {
    GET: { response: User; params: { id: string } };
    PUT: { response: User; params: { id: string }; body: UpdateUserRequest };
    DELETE: { response: void; params: { id: string } };
  };
  '/orders': {
    GET: { response: Order[]; query: { userId?: string; status?: OrderStatus } };
    POST: { response: Order; body: CreateOrderRequest };
  };
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

// Extract route info
type RouteConfig<
  T extends keyof APIRoutes,
  M extends Method
> = APIRoutes[T] extends { [K in M]: infer C } ? C : never;

type Response<T extends keyof APIRoutes, M extends Method> =
  RouteConfig<T, M> extends { response: infer R } ? R : never;

type Query<T extends keyof APIRoutes, M extends Method> =
  RouteConfig<T, M> extends { query: infer Q } ? Q : never;

type Body<T extends keyof APIRoutes, M extends Method> =
  RouteConfig<T, M> extends { body: infer B } ? B : never;

// API client implementation
class APIClient {
  async request<T extends keyof APIRoutes, M extends Method>(
    method: M,
    path: T,
    options?: {
      query?: Query<T, M>;
      body?: Body<T, M>;
    }
  ): Promise<Response<T, M>> {
    // Implementation
    const url = new URL(path as string, this.baseUrl);
    if (options?.query) {
      Object.entries(options.query).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      });
    }
    
    const response = await fetch(url, {
      method,
      body: options?.body ? JSON.stringify(options.body) : undefined,
      headers: { 'Content-Type': 'application/json' }
    });
    
    return response.json();
  }

  // Convenience methods with full type inference
  get = <T extends keyof APIRoutes>(
    path: T,
    query?: Query<T, 'GET'>
  ) => this.request('GET', path, { query });

  post = <T extends keyof APIRoutes>(
    path: T,
    body: Body<T, 'POST'>
  ) => this.request('POST', path, { body });
}

// Usage - fully typed!
const api = new APIClient();

const users = await api.get('/users', { limit: 10 }); // User[]
const user = await api.get('/users/:id'); // User
const newUser = await api.post('/users', { name: 'Alice', email: 'alice@example.com' }); // User

// Errors caught at compile time
api.get('/users', { invalid: true }); // Error: 'invalid' does not exist in query type
api.post('/users', { name: 123 }); // Error: number not assignable to string
```

**Production Considerations**:
- Path params (`:id`) need runtime substitution
- Consider generating types from OpenAPI spec
- Add error handling types for failed requests

## Edge Cases

### Case 1: Working with Index Signatures

**Scenario**: Objects with dynamic keys that still need type safety.

**Symptoms**:
- Using `any` for dynamic object access
- Runtime errors from wrong property types

**Handling Strategy**:
```typescript
// BAD: any for dynamic access
const config: any = loadConfig();
const value = config.someKey; // any

// GOOD: Index signature with unknown
interface Config {
  knownKey: string;
  [key: string]: unknown;
}

const config: Config = loadConfig();
const known = config.knownKey; // string
const dynamic = config.someKey; // unknown - must validate

// BETTER: Record with specific value type
type FeatureFlags = Record<string, boolean>;

const flags: FeatureFlags = {
  darkMode: true,
  betaFeatures: false
};

// Type-safe access
const isDark = flags.darkMode; // boolean

// BEST: Explicit union for known keys + noUncheckedIndexedAccess
type KnownFlags = 'darkMode' | 'betaFeatures' | 'newUI';
type Flags = Record<KnownFlags, boolean>;
```

### Case 2: Deeply Nested Types

**Scenario**: Working with complex nested structures.

**Root Cause**: Accessing nested properties without proper narrowing.

**Resolution**:
```typescript
// Utility for deep property access
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

// Path-based access
type PathImpl<T, Key extends keyof T> = Key extends string
  ? T[Key] extends Record<string, any>
    ? | `${Key}.${PathImpl<T[Key], Exclude<keyof T[Key], keyof any[]>> & string}`
      | `${Key}.${Exclude<keyof T[Key], keyof any[]> & string}`
    : never
  : never;

type Path<T> = PathImpl<T, keyof T> | keyof T;

// Safe get function
function get<T, P extends Path<T>>(obj: T, path: P): PathValue<T, P> {
  const keys = (path as string).split('.');
  return keys.reduce((acc: any, key) => acc?.[key], obj);
}
```

## Troubleshooting

### Issue 1: Type Instantiation is Excessively Deep

**Symptom**:
```
Type instantiation is excessively deep and possibly infinite
```

**Solution**:
```typescript
// BAD: Recursive type without depth limit
type DeepPath<T> = {
  [K in keyof T]: T[K] extends object 
    ? K | `${K & string}.${DeepPath<T[K]>}` // Can recurse infinitely
    : K;
}[keyof T];

// GOOD: Add depth limit
type DeepPathWithLimit<T, Depth extends number = 5> = Depth extends 0
  ? never
  : {
      [K in keyof T]: T[K] extends object
        ? K | `${K & string}.${DeepPathWithLimit<T[K], Prev[Depth]>}`
        : K;
    }[keyof T];

type Prev = [never, 0, 1, 2, 3, 4, 5];
```

### Issue 2: Type X is Not Assignable to Type Y

**Symptom**: Complex generic types don't match.

**Solution**: Use type assertion helpers in development.
```typescript
// Debugging helper - shows actual type
type Debug<T> = { [K in keyof T]: T[K] };

// Usage
type MyType = Debug<ComplexGenericType>;
// Hover over MyType to see expanded type

// Equality helper
type Equals<X, Y> = (<T>() => T extends X ? 1 : 2) extends
  (<T>() => T extends Y ? 1 : 2) ? true : false;

type Test = Equals<MyType, ExpectedType>; // true or false
```

## Best Practices

### 1. Prefer Interface for Objects, Type for Unions

**Why**: Interfaces have better error messages and can be extended.

**How**:
```typescript
// GOOD: Interface for object shapes
interface User {
  id: string;
  name: string;
}

interface Admin extends User {
  permissions: string[];
}

// GOOD: Type for unions and primitives
type Status = 'pending' | 'active' | 'suspended';
type UserId = Brand<string, 'UserId'>;
type Result<T> = Success<T> | Failure;
```

### 2. Use const Assertions for Literal Types

**Why**: Prevents type widening.

**How**:
```typescript
// Without const, type is string[]
const statuses = ['pending', 'active', 'done'];
type Status = (typeof statuses)[number]; // string

// With const, type is tuple of literals  
const statuses = ['pending', 'active', 'done'] as const;
type Status = (typeof statuses)[number]; // 'pending' | 'active' | 'done'

// Works for objects too
const config = {
  endpoint: '/api',
  timeout: 5000
} as const;

type Config = typeof config;
// { readonly endpoint: '/api'; readonly timeout: 5000 }
```

### 3. Validate Unknown at Boundaries

**Why**: External data cannot be trusted.

**How**:
```typescript
import { z } from 'zod';

// Define schema
const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email()
});

type User = z.infer<typeof UserSchema>;

// Validate at API boundary
async function fetchUser(id: string): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  const data: unknown = await response.json();
  return UserSchema.parse(data); // Throws if invalid
}
```

## Success Criteria

**Functional Requirements:**
- [ ] No `any` types in codebase (or explicitly documented exceptions)
- [ ] All API boundaries validated with Zod or similar
- [ ] Discriminated unions for state management
- [ ] Type guards for runtime narrowing

**Non-Functional Requirements:**
- [ ] Build completes with strict mode enabled
- [ ] IDE autocompletion works correctly
- [ ] Error messages are helpful

**Code Quality:**
- [ ] Generic types have constraints
- [ ] Complex types are documented
- [ ] No type assertions (`as`) except for branded types

**Validation Commands:**
```bash
# Type check with strict mode
npx tsc --noEmit --strict

# Find any usages
grep -r ": any" src/ --include="*.ts" --include="*.tsx"

# ESLint no-explicit-any
npx eslint . --rule '@typescript-eslint/no-explicit-any: error'
```

## References

### Official Documentation
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Template Literal Types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

### Additional Reading
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
- [Type Challenges](https://github.com/type-challenges/type-challenges)

### Related Skills
- [typescript-advanced-patterns](../typescript-advanced-patterns/SKILL.md)
- [zod-schema-validation](../zod-schema-validation/SKILL.md)
