---
name: zod-schema-validation
description: Runtime type validation with Zod for TypeScript applications. Covers schema definition, parsing, transformations, and error handling. Use when validating API inputs, form data, environment variables, or any runtime data in TypeScript projects.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires TypeScript 4.5+ and Zod 3.x.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: typescript
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [zod, validation, typescript, schema, parsing, type-safety]
allowed-tools: Bash(npm:*) Read Write
---

# Zod Schema Validation

## When to use this skill

Use this skill for implementing runtime type validation that provides both compile-time TypeScript types and runtime validation in a single schema definition.

**Primary Use Cases:**
- Validating API request/response bodies
- Form input validation
- Environment variable parsing
- Configuration file validation
- Database record validation

**Trigger Keywords:**
Zod, schema validation, type validation, runtime validation, parsing, TypeScript types, z.object, z.string, z.number

**Related Skills:**
- `zod-form-validation` - Form-specific patterns
- `typescript-advanced-patterns` - TypeScript integration
- `fastify-schema-validation` - API integration

---

## Prerequisites

### Required Packages

```bash
npm install zod@3
```

---

## Instructions

### Step 1: Define Basic Schemas

```typescript
import { z } from 'zod';

// Primitive types
const stringSchema = z.string();
const numberSchema = z.number();
const booleanSchema = z.boolean();
const dateSchema = z.date();

// Object schema
const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(100),
  email: z.string().email(),
  age: z.number().int().positive().optional(),
  role: z.enum(['user', 'admin', 'moderator']),
  createdAt: z.date(),
});

// Infer TypeScript type from schema
type User = z.infer<typeof userSchema>;
// Equivalent to:
// interface User {
//   id: string;
//   name: string;
//   email: string;
//   age?: number | undefined;
//   role: 'user' | 'admin' | 'moderator';
//   createdAt: Date;
// }
```

### Step 2: Parse and Validate Data

```typescript
// parse() throws on invalid data
try {
  const user = userSchema.parse({
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'admin',
    createdAt: new Date(),
  });
  console.log('Valid user:', user);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('Validation errors:', error.errors);
  }
}

// safeParse() returns success/failure result
const result = userSchema.safeParse(unknownData);
if (result.success) {
  console.log('Valid:', result.data);
} else {
  console.log('Errors:', result.error.format());
}
```

### Step 3: Complex Schema Patterns

```typescript
// Arrays
const tagsSchema = z.array(z.string()).min(1).max(10);

// Unions
const idSchema = z.union([z.string().uuid(), z.number().int()]);
// Shorthand: z.string().uuid().or(z.number().int())

// Discriminated unions (efficient for API responses)
const apiResponseSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('success'),
    data: z.object({ userId: z.string() }),
  }),
  z.object({
    status: z.literal('error'),
    error: z.object({ message: z.string(), code: z.number() }),
  }),
]);

// Records (key-value maps)
const settingsSchema = z.record(z.string(), z.boolean());

// Nullable vs Optional
const nullableField = z.string().nullable(); // string | null
const optionalField = z.string().optional(); // string | undefined
const nullishField = z.string().nullish(); // string | null | undefined
```

### Step 4: Transformations and Coercion

```typescript
// Transform parsed values
const dateFromString = z.string().transform((val) => new Date(val));

// Coerce values to target type
const coercedNumber = z.coerce.number(); // "42" -> 42
const coercedBoolean = z.coerce.boolean(); // "true" -> true
const coercedDate = z.coerce.date(); // "2024-01-01" -> Date

// Default values
const withDefault = z.string().default('default value');

// Preprocessing
const trimmedString = z.preprocess(
  (val) => (typeof val === 'string' ? val.trim() : val),
  z.string()
);

// Chained transforms
const usernameSchema = z
  .string()
  .min(3)
  .max(20)
  .trim()
  .toLowerCase()
  .transform((val) => val.replace(/\s+/g, '_'));
```

### Step 5: Custom Error Messages

```typescript
const formSchema = z.object({
  email: z.string({
    required_error: 'Email is required',
    invalid_type_error: 'Email must be a string',
  }).email({ message: 'Please enter a valid email address' }),

  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/[A-Z]/, { message: 'Password must contain an uppercase letter' })
    .regex(/[0-9]/, { message: 'Password must contain a number' }),

  age: z
    .number()
    .min(18, { message: 'You must be at least 18 years old' })
    .max(120, { message: 'Please enter a valid age' }),
});
```

---

## Examples

### Example 1: API Request Validation

```typescript
import { z } from 'zod';

// Request body schema
const createPostSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(10),
  tags: z.array(z.string()).optional().default([]),
  published: z.boolean().optional().default(false),
});

// Query parameters schema
const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['newest', 'oldest', 'popular']).default('newest'),
});

// API route handler
async function createPost(request: Request) {
  const body = await request.json();
  const result = createPostSchema.safeParse(body);

  if (!result.success) {
    return new Response(JSON.stringify({
      error: 'Validation failed',
      details: result.error.flatten(),
    }), { status: 400 });
  }

  // result.data is fully typed
  const post = await db.posts.create({ data: result.data });
  return new Response(JSON.stringify(post), { status: 201 });
}
```

### Example 2: Environment Variables

```typescript
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  ENABLE_LOGGING: z.coerce.boolean().default(true),
});

// Parse and validate at startup
export const env = envSchema.parse(process.env);

// Type-safe access
console.log(env.NODE_ENV); // TypeScript knows this is 'development' | 'production' | 'test'
```

---

## Best Practices

### 1. Infer Types from Schemas

Always derive types from schemas instead of defining them separately:

```typescript
// GOOD
const userSchema = z.object({ name: z.string() });
type User = z.infer<typeof userSchema>;

// AVOID - Types can drift from schema
interface User { name: string }
const userSchema = z.object({ name: z.string() });
```

### 2. Use safeParse for User Input

Use `safeParse` instead of `parse` when handling untrusted input:

```typescript
const result = schema.safeParse(input);
if (!result.success) {
  return handleError(result.error);
}
// Use result.data
```

### 3. Compose Reusable Schemas

Build complex schemas from smaller, reusable pieces:

```typescript
const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  country: z.string(),
});

const userSchema = z.object({
  name: z.string(),
  address: addressSchema,
  billingAddress: addressSchema.optional(),
});
```

---

## Success Criteria

- [ ] Schemas define both validation rules and types
- [ ] Error messages are user-friendly
- [ ] safeParse used for untrusted input
- [ ] Complex schemas composed from reusable parts

---

## References

- [Zod Documentation](https://zod.dev)
- [Zod GitHub](https://github.com/colinhacks/zod)
