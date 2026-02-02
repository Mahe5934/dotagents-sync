---
name: zod-form-validation
description: Validate React forms with Zod schemas. Covers integration with React Hook Form, server actions, and real-time validation patterns. Use when building type-safe forms with runtime validation in React applications.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+, Zod 3.x, and optionally React Hook Form 7.x.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [zod, forms, validation, react-hook-form, form-validation, typescript]
allowed-tools: Bash(npm:*) Read Write
---

# Zod Form Validation

## When to use this skill

Use this skill for implementing type-safe form validation in React applications using Zod schemas with React Hook Form or Server Actions.

**Primary Use Cases:**
- Multi-field form validation
- Real-time validation feedback
- Server action form handling in Next.js
- Complex conditional validation
- Cross-field validation

**Trigger Keywords:**
Zod form, React Hook Form, zodResolver, form validation, useForm, server action validation, form schema

**Related Skills:**
- `zod-schema-validation` - Base Zod patterns
- `nextjs-15-server-actions` - Server form handling
- `react-19-hooks-patterns` - React hooks

---

## Prerequisites

### Required Packages

```bash
npm install zod react-hook-form @hookform/resolvers
```

---

## Instructions

### Step 1: Define Form Schema

```typescript
// schemas/auth.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export type RegisterFormData = z.infer<typeof registerSchema>;
```

### Step 2: Create Form with React Hook Form

```tsx
// components/LoginForm.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormData } from '@/schemas/auth';

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    console.log('Valid form data:', data);
    // Submit to API
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          {...register('email')}
          type="email"
          id="email"
          className={`w-full px-3 py-2 border rounded ${
            errors.email ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Password
        </label>
        <input
          {...register('password')}
          type="password"
          id="password"
          className={`w-full px-3 py-2 border rounded ${
            errors.password ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.password && (
          <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
        )}
      </div>

      <div className="flex items-center">
        <input
          {...register('rememberMe')}
          type="checkbox"
          id="rememberMe"
          className="mr-2"
        />
        <label htmlFor="rememberMe" className="text-sm">
          Remember me
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
```

### Step 3: Server Action Validation (Next.js)

```typescript
// actions/auth.ts
'use server';

import { z } from 'zod';
import { loginSchema } from '@/schemas/auth';

export type FormState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export async function loginAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const rawData = {
    email: formData.get('email'),
    password: formData.get('password'),
    rememberMe: formData.get('rememberMe') === 'on',
  };

  const result = loginSchema.safeParse(rawData);

  if (!result.success) {
    return {
      success: false,
      message: 'Validation failed',
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Authenticate user
  try {
    await authenticateUser(result.data);
    return { success: true, message: 'Login successful' };
  } catch (error) {
    return { success: false, message: 'Invalid credentials' };
  }
}
```

```tsx
// components/LoginFormServerAction.tsx
'use client';

import { useActionState } from 'react';
import { loginAction, type FormState } from '@/actions/auth';

const initialState: FormState = {
  success: false,
  message: '',
};

export default function LoginFormServerAction() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <input
          type="email"
          name="email"
          placeholder="Email"
          className={state.errors?.email ? 'border-red-500' : ''}
        />
        {state.errors?.email?.map((error) => (
          <p key={error} className="text-red-500 text-sm">{error}</p>
        ))}
      </div>

      <div>
        <input
          type="password"
          name="password"
          placeholder="Password"
        />
        {state.errors?.password?.map((error) => (
          <p key={error} className="text-red-500 text-sm">{error}</p>
        ))}
      </div>

      <button type="submit" disabled={isPending}>
        {isPending ? 'Signing in...' : 'Sign In'}
      </button>

      {state.message && !state.success && (
        <p className="text-red-500">{state.message}</p>
      )}
    </form>
  );
}
```

---

## Examples

### Example: Complex Form with Conditional Validation

```typescript
const orderSchema = z.object({
  deliveryMethod: z.enum(['pickup', 'delivery']),
  address: z.string().optional(),
  notes: z.string().max(500).optional(),
}).superRefine((data, ctx) => {
  if (data.deliveryMethod === 'delivery' && !data.address) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Address is required for delivery',
      path: ['address'],
    });
  }
});
```

---

## Best Practices

### 1. Centralize Form Schemas

Keep schemas in dedicated files for reuse between client and server validation.

### 2. Provide Clear Error Messages

Always include user-friendly error messages in schema definitions.

### 3. Use realtime Validation Mode

Enable `mode: 'onBlur'` or `mode: 'onChange'` for better UX:

```tsx
useForm({
  resolver: zodResolver(schema),
  mode: 'onBlur',
});
```

---

## Success Criteria

- [ ] Form validation provides real-time feedback
- [ ] Error messages are user-friendly
- [ ] Types are inferred from schemas
- [ ] Server actions validate identically to client

---

## References

- [React Hook Form](https://react-hook-form.com)
- [hookform/resolvers](https://github.com/react-hook-form/resolvers)
