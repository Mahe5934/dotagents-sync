---
name: fastify-schema-validation
description: Implement comprehensive schema validation in Fastify using JSON Schema, TypeBox, and Zod. Covers request/response validation, custom formats, error handling, and performance optimization. Use when building type-safe APIs with strict input validation.
license: Apache-2.0
compatibility: Fastify 4.x+, Node.js 18+, TypeScript 5+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: fastify
  category: backend
  runtime: nodejs
  platform: multi
  tags: [fastify, validation, schema, typebox, zod, json-schema, typescript]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Fastify Schema Validation

## When to use this skill

Use this skill when implementing comprehensive request and response validation in Fastify applications with full TypeScript type inference.

**Primary Use Cases:**
- Validating API request bodies, query parameters, and headers
- Enforcing response schema contracts
- Building type-safe APIs with automatic TypeScript inference
- Custom validation formats (dates, UUIDs, emails)

**Trigger Keywords:**
Fastify validation, JSON Schema, TypeBox, Zod validation, request validation, response schema, ajv, custom formats

**Related Skills:** `fastify-api-design`, `fastify-error-handling`, `zod-schema-validation`

## Prerequisites

### Required Packages
```bash
# TypeBox approach (recommended)
npm install fastify @fastify/type-provider-typebox @sinclair/typebox

# Zod approach
npm install fastify @fastify/type-provider-zod zod

# Development
npm install -D typescript @types/node
```

## Instructions

### Step 1: Configure Type Provider

```typescript
// src/app.ts - TypeBox Provider
import Fastify from 'fastify';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';

export function buildApp() {
  const app = Fastify({
    logger: true,
    ajv: {
      customOptions: {
        removeAdditional: 'all',
        coerceTypes: true,
        useDefaults: true,
        allErrors: true
      }
    }
  }).withTypeProvider<TypeBoxTypeProvider>();

  return app;
}
```

```typescript
// src/app.ts - Zod Provider
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';

export function buildApp() {
  const app = Fastify({ logger: true }).withTypeProvider<ZodTypeProvider>();
  
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  return app;
}
```

### Step 2: Define Schemas with TypeBox

```typescript
// src/schemas/user.schema.ts
import { Type, Static } from '@sinclair/typebox';

// Base schemas
export const EmailSchema = Type.String({ format: 'email' });
export const UUIDSchema = Type.String({ format: 'uuid' });
export const PasswordSchema = Type.String({ minLength: 8, maxLength: 128 });

// User entity
export const UserSchema = Type.Object({
  id: UUIDSchema,
  email: EmailSchema,
  name: Type.String({ minLength: 1, maxLength: 100 }),
  role: Type.Union([Type.Literal('admin'), Type.Literal('user')]),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' })
});

// Create user request
export const CreateUserSchema = Type.Object({
  email: EmailSchema,
  name: Type.String({ minLength: 1, maxLength: 100 }),
  password: PasswordSchema,
  role: Type.Optional(Type.Union([Type.Literal('admin'), Type.Literal('user')]))
});

// Update user request
export const UpdateUserSchema = Type.Partial(
  Type.Omit(CreateUserSchema, ['password'])
);

// Query parameters
export const UserQuerySchema = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 20 })),
  sort: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
  search: Type.Optional(Type.String({ minLength: 1 }))
});

// Path parameters
export const UserParamsSchema = Type.Object({
  id: UUIDSchema
});

// Derive TypeScript types
export type User = Static<typeof UserSchema>;
export type CreateUser = Static<typeof CreateUserSchema>;
export type UpdateUser = Static<typeof UpdateUserSchema>;
export type UserQuery = Static<typeof UserQuerySchema>;
export type UserParams = Static<typeof UserParamsSchema>;
```

### Step 3: Define Schemas with Zod

```typescript
// src/schemas/user.zod.ts
import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1).max(100),
  role: z.enum(['admin', 'user']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  password: z.string().min(8).max(128),
  role: z.enum(['admin', 'user']).optional().default('user')
});

export const UpdateUserSchema = CreateUserSchema.omit({ password: true }).partial();

export const UserQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['asc', 'desc']).optional(),
  search: z.string().min(1).optional()
});

export const UserParamsSchema = z.object({
  id: z.string().uuid()
});

export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type UserQuery = z.infer<typeof UserQuerySchema>;
export type UserParams = z.infer<typeof UserParamsSchema>;
```

### Step 4: Apply Schemas to Routes

```typescript
// src/routes/users.ts - TypeBox
import { FastifyPluginAsync } from 'fastify';
import { Type } from '@sinclair/typebox';
import {
  UserSchema,
  CreateUserSchema,
  UpdateUserSchema,
  UserParamsSchema,
  UserQuerySchema
} from '../schemas/user.schema.js';

const ErrorResponseSchema = Type.Object({
  statusCode: Type.Integer(),
  error: Type.String(),
  message: Type.String()
});

const usersRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /users - List with pagination
  fastify.get('/', {
    schema: {
      querystring: UserQuerySchema,
      response: {
        200: Type.Object({
          data: Type.Array(UserSchema),
          pagination: Type.Object({
            page: Type.Integer(),
            limit: Type.Integer(),
            total: Type.Integer(),
            totalPages: Type.Integer()
          })
        })
      }
    }
  }, async (request) => {
    const { page, limit, sort, search } = request.query;
    // Implementation
    return { data: [], pagination: { page, limit, total: 0, totalPages: 0 } };
  });

  // GET /users/:id
  fastify.get('/:id', {
    schema: {
      params: UserParamsSchema,
      response: {
        200: UserSchema,
        404: ErrorResponseSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    // Fetch user
    return reply.notFound('User not found');
  });

  // POST /users
  fastify.post('/', {
    schema: {
      body: CreateUserSchema,
      response: {
        201: UserSchema,
        409: ErrorResponseSchema
      }
    }
  }, async (request, reply) => {
    const userData = request.body;
    // Create user
    reply.status(201);
    return {
      id: crypto.randomUUID(),
      email: userData.email,
      name: userData.name,
      role: userData.role || 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  });

  // PATCH /users/:id
  fastify.patch('/:id', {
    schema: {
      params: UserParamsSchema,
      body: UpdateUserSchema,
      response: {
        200: UserSchema,
        404: ErrorResponseSchema
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    const updates = request.body;
    // Update user
    return reply.notFound('User not found');
  });
};

export default usersRoutes;
```

### Step 5: Custom Validation Formats

```typescript
// src/plugins/validation.ts
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

const validationPlugin: FastifyPluginAsync = async (fastify) => {
  // Add custom formats
  fastify.addSchema({
    $id: 'phone',
    type: 'string',
    pattern: '^\\+?[1-9]\\d{1,14}$'
  });

  // Custom keyword for password strength
  fastify.server.on('listening', () => {
    const ajv = fastify.getDefaultJsonParser().ajv;
    
    ajv.addKeyword({
      keyword: 'strongPassword',
      type: 'string',
      validate: (schema: boolean, data: string) => {
        if (!schema) return true;
        const hasUppercase = /[A-Z]/.test(data);
        const hasLowercase = /[a-z]/.test(data);
        const hasNumber = /[0-9]/.test(data);
        const hasSpecial = /[!@#$%^&*]/.test(data);
        return hasUppercase && hasLowercase && hasNumber && hasSpecial;
      }
    });
  });
};

export default fp(validationPlugin);
```

### Step 6: Validation Error Handling

```typescript
// src/plugins/error-handler.ts
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

const errorHandlerPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.setErrorHandler((error, request, reply) => {
    // Validation errors
    if (error.validation) {
      const errors: ValidationError[] = error.validation.map((err) => ({
        field: err.instancePath.slice(1) || err.params?.missingProperty || 'unknown',
        message: err.message || 'Validation failed',
        value: err.params
      }));

      return reply.status(400).send({
        statusCode: 400,
        error: 'Validation Error',
        message: 'Request validation failed',
        details: errors
      });
    }

    // Other errors
    fastify.log.error(error);
    return reply.status(error.statusCode || 500).send({
      statusCode: error.statusCode || 500,
      error: error.name || 'Internal Server Error',
      message: error.message
    });
  });
};

export default fp(errorHandlerPlugin);
```

## Examples

### Example 1: Nested Object Validation

```typescript
import { Type, Static } from '@sinclair/typebox';

const AddressSchema = Type.Object({
  street: Type.String({ minLength: 1 }),
  city: Type.String({ minLength: 1 }),
  postalCode: Type.String({ pattern: '^\\d{5}(-\\d{4})?$' }),
  country: Type.String({ minLength: 2, maxLength: 2 })
});

const OrderSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  items: Type.Array(Type.Object({
    productId: Type.String(),
    quantity: Type.Integer({ minimum: 1 }),
    price: Type.Number({ minimum: 0 })
  }), { minItems: 1 }),
  shippingAddress: AddressSchema,
  billingAddress: Type.Optional(AddressSchema)
});

type Order = Static<typeof OrderSchema>;
```

### Example 2: Conditional Validation

```typescript
import { Type } from '@sinclair/typebox';

// Different validation based on payment method
const PaymentSchema = Type.Union([
  Type.Object({
    method: Type.Literal('card'),
    cardNumber: Type.String({ pattern: '^\\d{16}$' }),
    expiry: Type.String({ pattern: '^\\d{2}/\\d{2}$' }),
    cvv: Type.String({ pattern: '^\\d{3,4}$' })
  }),
  Type.Object({
    method: Type.Literal('bank'),
    accountNumber: Type.String(),
    routingNumber: Type.String({ pattern: '^\\d{9}$' })
  }),
  Type.Object({
    method: Type.Literal('paypal'),
    email: Type.String({ format: 'email' })
  })
]);
```

### Example 3: Header Validation

```typescript
fastify.get('/api/resource', {
  schema: {
    headers: Type.Object({
      'x-api-key': Type.String({ minLength: 32 }),
      'x-request-id': Type.Optional(Type.String({ format: 'uuid' }))
    }),
    response: {
      200: ResourceSchema
    }
  }
}, async (request) => {
  const apiKey = request.headers['x-api-key'];
  // Process request
});
```

## Edge Cases

### Case 1: Empty Request Body

```typescript
// Allow empty body with optional fields
const OptionalUpdateSchema = Type.Partial(Type.Object({
  name: Type.String(),
  email: Type.String({ format: 'email' })
}));

// Require at least one field
fastify.patch('/resource/:id', {
  preValidation: async (request, reply) => {
    if (Object.keys(request.body as object).length === 0) {
      return reply.badRequest('At least one field required');
    }
  },
  schema: { body: OptionalUpdateSchema }
}, handler);
```

### Case 2: File Upload Validation

```typescript
import multipart from '@fastify/multipart';

await fastify.register(multipart, {
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1
  }
});

fastify.post('/upload', async (request, reply) => {
  const file = await request.file();
  
  if (!file) {
    return reply.badRequest('No file uploaded');
  }
  
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.mimetype)) {
    return reply.badRequest('Invalid file type');
  }
  
  // Process file
});
```

### Case 3: Array with Unique Items

```typescript
import { Type } from '@sinclair/typebox';

const TagsSchema = Type.Array(
  Type.String({ minLength: 1, maxLength: 50 }),
  { 
    minItems: 1, 
    maxItems: 10,
    uniqueItems: true 
  }
);
```

## Troubleshooting

### Issue 1: Type Inference Not Working

**Symptoms**: TypeScript shows `any` or generic types for request.body

**Solution**: Ensure type provider is configured correctly
```typescript
// Wrong
const app = Fastify();

// Correct
const app = Fastify().withTypeProvider<TypeBoxTypeProvider>();
```

### Issue 2: Validation Errors Not Detailed

**Solution**: Enable allErrors in AJV options
```typescript
const app = Fastify({
  ajv: {
    customOptions: {
      allErrors: true,
      verbose: true
    }
  }
});
```

### Issue 3: Default Values Not Applied

**Solution**: Enable useDefaults option
```typescript
ajv: {
  customOptions: {
    useDefaults: true
  }
}
```

## Best Practices

### 1. Schema Organization
```
src/
  schemas/
    common.schema.ts    # Shared types (pagination, errors)
    user.schema.ts      # User-related schemas
    product.schema.ts   # Product-related schemas
    index.ts            # Re-exports
```

### 2. Response Schema for Security
Always define response schemas to prevent accidental data exposure.

```typescript
// Prevents leaking password even if handler returns it
const PublicUserSchema = Type.Omit(UserSchema, ['password', 'internalNotes']);
```

### 3. Shared Schema References
```typescript
const PaginationSchema = Type.Object({
  page: Type.Integer({ minimum: 1, default: 1 }),
  limit: Type.Integer({ minimum: 1, maximum: 100, default: 20 })
});

// @id for reuse
fastify.addSchema({
  $id: 'Pagination',
  ...PaginationSchema
});

// Reference in routes
querystring: Type.Ref('Pagination')
```

### 4. Validation at Plugin Level
```typescript
const usersPlugin: FastifyPluginAsync = async (fastify) => {
  // All routes in this plugin require auth header
  fastify.addHook('preValidation', async (request, reply) => {
    if (!request.headers.authorization) {
      return reply.unauthorized();
    }
  });
};
```

## Success Criteria

- [ ] All request bodies validated with schemas
- [ ] Response schemas defined for all endpoints
- [ ] TypeScript types inferred from schemas
- [ ] Custom validation formats registered
- [ ] Validation errors formatted consistently
- [ ] No sensitive data in responses (enforced by schema)

## References

- [Fastify Validation Documentation](https://www.fastify.io/docs/latest/Reference/Validation-and-Serialization/)
- [TypeBox Documentation](https://github.com/sinclairzx81/typebox)
- [Fastify Type Providers](https://www.fastify.io/docs/latest/Reference/Type-Providers/)
- [AJV JSON Schema Validator](https://ajv.js.org/)
