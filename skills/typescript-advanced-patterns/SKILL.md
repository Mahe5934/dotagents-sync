---
name: typescript-advanced-patterns
description: Advanced TypeScript patterns for type-safe applications. Covers generics, conditional types, mapped types, template literals, branded types, and utility type construction. Use when building type-safe APIs, libraries, or applications requiring sophisticated type inference.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires TypeScript 5.0+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: typescript
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [typescript, types, generics, utility-types, type-safety, patterns]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# TypeScript Advanced Patterns

## When to use this skill

Use this skill when implementing advanced TypeScript patterns for maximum type safety.

**Primary Use Cases:**
- Building type-safe APIs and libraries
- Creating reusable generic utilities
- Implementing compile-time validation
- Building discriminated unions and exhaustive checks
- Creating branded/nominal types

**Trigger Keywords:**
generics, conditional types, mapped types, template literal types, branded types, infer, utility types, type guards, discriminated unions, type narrowing

**Applicable Situations:**
- **API Clients**: Type-safe request/response handling
- **Form Libraries**: Generic form state types
- **State Management**: Strictly typed actions/reducers
- **ORM/Query Builders**: Type-safe database queries
- **Validation Libraries**: Type-safe schema inference

**Related Skills:**
- `zod-schema-validation` - Runtime type validation
- `trpc-end-to-end-types` - Type-safe APIs

**When NOT to use:**
- Simple applications with basic types
- When types add complexity without benefit
- Performance-critical code during compilation

---

## Prerequisites

### Required Tools

```bash
npm install --save-dev typescript@^5.0.0
```

### TypeScript Configuration

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noPropertyAccessFromIndexSignature": true
  }
}
```

---

## Instructions

### Step 1: Generic Constraints and Defaults

```typescript
// Generic with constraints
interface HasId {
  id: string | number;
}

function findById<T extends HasId>(items: T[], id: T['id']): T | undefined {
  return items.find(item => item.id === id);
}

// Generic with default
interface PaginatedResponse<T, M = Record<string, unknown>> {
  data: T[];
  meta: M;
  pagination: {
    page: number;
    total: number;
  };
}

// Usage
interface User { id: number; name: string; }
const response: PaginatedResponse<User> = {
  data: [{ id: 1, name: 'John' }],
  meta: {},
  pagination: { page: 1, total: 10 },
};

// With custom meta
interface CustomMeta { cached: boolean; }
const cached: PaginatedResponse<User, CustomMeta> = {
  data: [],
  meta: { cached: true },
  pagination: { page: 1, total: 0 },
};
```

### Step 2: Conditional Types with Infer

```typescript
// Extract return type of async function
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;

type AsyncResult = UnwrapPromise<Promise<string>>; // string
type SyncResult = UnwrapPromise<number>; // number

// Extract array element type
type ArrayElement<T> = T extends readonly (infer E)[] ? E : never;

type Item = ArrayElement<string[]>; // string

// Extract function parameters
type FirstParameter<T extends (...args: any[]) => any> =
  T extends (first: infer F, ...rest: any[]) => any ? F : never;

function greet(name: string, age: number): void {}
type NameParam = FirstParameter<typeof greet>; // string

// Conditional return types
function process<T extends string | number>(
  value: T
): T extends string ? string[] : number[] {
  if (typeof value === 'string') {
    return value.split('') as any;
  }
  return [value] as any;
}

const strings = process('hello'); // string[]
const numbers = process(42); // number[]
```

### Step 3: Mapped Types and Key Remapping

```typescript
// Make all properties optional
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Make all properties required
type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

// Key remapping with template literals
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

interface Person {
  name: string;
  age: number;
}

type PersonGetters = Getters<Person>;
// { getName: () => string; getAge: () => number; }

// Filter keys by value type
type FilterByType<T, U> = {
  [K in keyof T as T[K] extends U ? K : never]: T[K];
};

interface Mixed {
  name: string;
  age: number;
  active: boolean;
}

type StringProps = FilterByType<Mixed, string>; // { name: string }
```

### Step 4: Template Literal Types

```typescript
// Event handler types
type EventName = 'click' | 'focus' | 'blur';
type EventHandler = `on${Capitalize<EventName>}`;
// 'onClick' | 'onFocus' | 'onBlur'

// Route parameters
type ExtractParams<T extends string> =
  T extends `${infer _Start}:${infer Param}/${infer Rest}`
    ? Param | ExtractParams<Rest>
    : T extends `${infer _Start}:${infer Param}`
      ? Param
      : never;

type Params = ExtractParams<'/users/:userId/posts/:postId'>;
// 'userId' | 'postId'

// Type-safe CSS units
type CSSUnit = 'px' | 'rem' | 'em' | '%' | 'vh' | 'vw';
type CSSValue = `${number}${CSSUnit}`;

const width: CSSValue = '100px'; // OK
const height: CSSValue = '50%'; // OK
// const bad: CSSValue = '100'; // Error!

// Builder pattern types
type QueryBuilder<T extends string = ''> = {
  select: <S extends string>(
    fields: S
  ) => QueryBuilder<T extends '' ? `SELECT ${S}` : `${T} SELECT ${S}`>;
  from: <F extends string>(
    table: F
  ) => QueryBuilder<`${T} FROM ${F}`>;
  where: <W extends string>(
    condition: W
  ) => QueryBuilder<`${T} WHERE ${W}`>;
  build: () => T;
};
```

### Step 5: Branded/Nominal Types

```typescript
// Create branded types for type-safe IDs
declare const brand: unique symbol;

type Brand<T, B> = T & { [brand]: B };

type UserId = Brand<string, 'UserId'>;
type PostId = Brand<string, 'PostId'>;

// Factory functions
function createUserId(id: string): UserId {
  // Validate ID format here
  return id as UserId;
}

function createPostId(id: string): PostId {
  return id as PostId;
}

// Functions require specific branded types
function getUser(id: UserId): Promise<User> {
  return fetch(`/users/${id}`).then(r => r.json());
}

function getPost(id: PostId): Promise<Post> {
  return fetch(`/posts/${id}`).then(r => r.json());
}

// Usage
const userId = createUserId('user_123');
const postId = createPostId('post_456');

getUser(userId); // OK
// getUser(postId); // Error! Cannot use PostId where UserId expected

// Branded primitives for validation
type Email = Brand<string, 'Email'>;
type NonEmptyString = Brand<string, 'NonEmpty'>;
type PositiveNumber = Brand<number, 'Positive'>;

function validateEmail(value: string): Email | null {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return value as Email;
  }
  return null;
}
```

### Step 6: Discriminated Unions and Exhaustive Checking

```typescript
// Discriminated union
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

function handleResult<T>(result: Result<T>): T | never {
  if (result.success) {
    return result.data;
  }
  throw result.error;
}

// State machine with exhaustive check
type LoadingState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: string }
  | { status: 'error'; error: Error };

function assertNever(x: never): never {
  throw new Error(`Unexpected value: ${x}`);
}

function renderState(state: LoadingState): string {
  switch (state.status) {
    case 'idle':
      return 'Not started';
    case 'loading':
      return 'Loading...';
    case 'success':
      return state.data;
    case 'error':
      return state.error.message;
    default:
      // Exhaustive check - error if any case is missing
      return assertNever(state);
  }
}

// Action types for reducers
type Action =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'SET'; payload: number };

function reducer(state: number, action: Action): number {
  switch (action.type) {
    case 'INCREMENT':
      return state + 1;
    case 'DECREMENT':
      return state - 1;
    case 'SET':
      return action.payload;
    default:
      return assertNever(action);
  }
}
```

---

## Examples

### Example 1: Type-Safe API Client

```typescript
// Define API routes
interface ApiRoutes {
  '/users': { GET: User[]; POST: { body: CreateUser; response: User } };
  '/users/:id': { GET: User; PUT: { body: UpdateUser; response: User } };
  '/posts': { GET: Post[] };
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

type RouteParams<T extends string> =
  T extends `${infer _}:${infer Param}/${infer Rest}`
    ? { [K in Param | keyof RouteParams<Rest>]: string }
    : T extends `${infer _}:${infer Param}`
      ? { [K in Param]: string }
      : Record<string, never>;

// Type-safe fetch wrapper
async function api<
  Path extends keyof ApiRoutes,
  Method extends keyof ApiRoutes[Path] & HttpMethod
>(
  path: Path,
  method: Method,
  options?: {
    params?: RouteParams<Path>;
    body?: ApiRoutes[Path][Method] extends { body: infer B } ? B : never;
  }
): Promise<
  ApiRoutes[Path][Method] extends { response: infer R }
    ? R
    : ApiRoutes[Path][Method]
> {
  let url: string = path;
  if (options?.params) {
    for (const [key, value] of Object.entries(options.params)) {
      url = url.replace(`:${key}`, value);
    }
  }
  
  const response = await fetch(url, {
    method,
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });
  
  return response.json();
}

// Usage - fully type-safe
const users = await api('/users', 'GET'); // User[]
const user = await api('/users/:id', 'GET', { params: { id: '123' } }); // User
```

### Example 2: Builder Pattern with Types

```typescript
type RequiredKeys<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

interface QueryConfig {
  table?: string;
  select?: string[];
  where?: string;
  limit?: number;
}

class QueryBuilder<T extends QueryConfig = Record<string, never>> {
  private config: QueryConfig = {};

  from<Table extends string>(
    table: Table
  ): QueryBuilder<T & { table: Table }> {
    this.config.table = table;
    return this as any;
  }

  select<Fields extends string[]>(
    ...fields: Fields
  ): QueryBuilder<T & { select: Fields }> {
    this.config.select = fields;
    return this as any;
  }

  where(condition: string): QueryBuilder<T & { where: string }> {
    this.config.where = condition;
    return this as any;
  }

  // Only available after table and select are set
  build(
    this: QueryBuilder<RequiredKeys<QueryConfig, 'table' | 'select'>>
  ): string {
    const { table, select, where } = this.config;
    let query = `SELECT ${select!.join(', ')} FROM ${table}`;
    if (where) query += ` WHERE ${where}`;
    return query;
  }
}

// Usage
const query = new QueryBuilder()
  .from('users')
  .select('id', 'name')
  .where('active = true')
  .build(); // Works!

// const invalid = new QueryBuilder()
//   .from('users')
//   .build(); // Error! Missing select
```

---

## Edge Cases

### Case 1: Circular Type References

**Handling:**
```typescript
// Use interface for recursive types
interface TreeNode {
  value: string;
  children: TreeNode[];
}

// Or use type with explicit structure
type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONValue[]
  | { [key: string]: JSONValue };
```

### Case 2: Type Narrowing Not Working

**Handling:**
```typescript
// Use type guards
function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isError(value: unknown): value is Error {
  return value instanceof Error;
}

// Use assertion functions
function assertDefined<T>(value: T): asserts value is NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error('Value is not defined');
  }
}
```

---

## Troubleshooting

### Issue 1: Type Inference Too Slow

**Cause**: Deeply nested conditional types

**Solution:** Simplify types or use explicit type annotations:
```typescript
// Instead of deep inference
const result: ExpectedType = complexOperation();
```

### Issue 2: "Type instantiation is excessively deep"

**Cause**: Recursive type without termination

**Solution:** Add depth limit:
```typescript
type DeepPartial<T, Depth extends number = 5> = Depth extends 0
  ? T
  : { [P in keyof T]?: DeepPartial<T[P], Prev[Depth]> };

type Prev = [never, 0, 1, 2, 3, 4, 5];
```

### Issue 3: Union Type Not Narrowing

**Cause**: Missing discriminant property

**Solution:** Add a literal type discriminant:
```typescript
type Result =
  | { type: 'success'; data: string }  // 'type' is discriminant
  | { type: 'error'; error: Error };
```

---

## Best Practices

### 1. Prefer Interfaces for Objects

```typescript
// Interfaces - better error messages, faster compilation
interface User {
  id: string;
  name: string;
}

// Types - for unions, intersections, mapped types
type Status = 'active' | 'inactive';
type PartialUser = Partial<User>;
```

### 2. Use const Assertions for Literals

```typescript
// Without as const
const config = { env: 'production' }; // { env: string }

// With as const
const config = { env: 'production' } as const; // { readonly env: 'production' }
```

### 3. Avoid any, Use unknown

```typescript
// BAD
function parse(input: any): User { ... }

// GOOD
function parse(input: unknown): User {
  if (typeof input !== 'object' || input === null) {
    throw new Error('Invalid input');
  }
  // Validate and narrow type
  ...
}
```

---

## Success Criteria

- [ ] Generic types properly constrained
- [ ] Conditional types handle all cases
- [ ] Mapped types preserve modifiers correctly
- [ ] Template literals generate expected unions
- [ ] Branded types prevent ID mix-ups
- [ ] Discriminated unions have exhaustive checks
- [ ] No any types in production code

---

## References

### Official Documentation
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [Advanced Types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)
- [Template Literal Types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

### Related Skills
- [zod-schema-validation](../zod-schema-validation/SKILL.md)
- [trpc-end-to-end-types](../trpc-end-to-end-types/SKILL.md)
