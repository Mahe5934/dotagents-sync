---
name: nextjs-15-server-actions
description: Implement Server Actions in Next.js 15 for secure server-side mutations without API routes. Covers form handling, progressive enhancement, optimistic updates, and error handling. Use when building forms, mutations, or any server-side data modifications in Next.js App Router.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Next.js 15+, React 19+, TypeScript 5+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: frontend
  runtime: nodejs
  platform: vercel
  tags: [nextjs, server-actions, forms, mutations, react-19]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Next.js 15 Server Actions

## When to use this skill

Use this skill when you need to handle form submissions, data mutations, or server-side operations in Next.js 15 applications without creating separate API routes.

**Primary Use Cases:**
- Form submissions with server-side validation
- Database mutations (create, update, delete)
- File uploads with server processing
- Authentication actions (login, logout, signup)
- Any operation requiring server-side execution

**Trigger Keywords:**
Server Actions, Next.js forms, useFormState, useFormStatus, server mutations, form handling, progressive enhancement, Next.js 15 actions

**Applicable Situations:**
- **Form Handling**: Processing form data on the server
- **Database Operations**: CRUD operations without API routes
- **Authentication**: Login/logout/signup flows
- **File Processing**: Upload and process files server-side
- **Revalidation**: Triggering cache revalidation after mutations

**Related Skills:**
- `nextjs-15-app-router` - Routing fundamentals
- `nextjs-15-data-fetching` - Data loading patterns
- `zod-form-validation` - Schema validation
- `react-19-hooks-patterns` - React 19 hooks

**When NOT to use:**
- For data fetching (use Server Components or fetch)
- For real-time updates (use WebSockets)
- For third-party API proxying (use Route Handlers)
- When you need REST/GraphQL endpoints

---

## Prerequisites

### Required Tools
- **Node.js** (version 18.17.0 or higher)
- **Next.js** (version 15.0.0 or higher)
- **React** (version 19.0.0 or higher)

### Required Packages
```bash
npm install next@latest react@latest react-dom@latest
npm install zod  # For validation
```

### Environment Requirements
- **Runtime**: Node.js 18+ or Edge Runtime
- **TypeScript**: 5.0+ recommended

### Prior Knowledge
- Next.js App Router fundamentals
- React Server Components
- TypeScript basics
- Form handling concepts

---

## Instructions

### Step 1: Create a Basic Server Action

Define server actions in a separate file or inline in Server Components.

```typescript
// app/actions/user.ts
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

// Define validation schema
const createUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

export type CreateUserState = {
  errors?: {
    name?: string[];
    email?: string[];
    _form?: string[];
  };
  success?: boolean;
};

export async function createUser(
  prevState: CreateUserState,
  formData: FormData
): Promise<CreateUserState> {
  // Validate input
  const validatedFields = createUserSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { name, email } = validatedFields.data;

  try {
    // Perform database operation
    await db.user.create({
      data: { name, email },
    });
  } catch (error) {
    return {
      errors: {
        _form: ['Failed to create user. Please try again.'],
      },
    };
  }

  // Revalidate and redirect
  revalidatePath('/users');
  redirect('/users');
}
```

**Why this step**: Server Actions are async functions that run on the server, providing a secure way to handle mutations without exposing API endpoints.

### Step 2: Create Form Component with useActionState

```typescript
// app/users/new/page.tsx
'use client';

import { useActionState } from 'react';
import { createUser, type CreateUserState } from '@/app/actions/user';
import { SubmitButton } from '@/components/submit-button';

const initialState: CreateUserState = {};

export default function NewUserPage() {
  const [state, formAction] = useActionState(createUser, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="mt-1 block w-full rounded-md border p-2"
        />
        {state.errors?.name && (
          <p className="mt-1 text-sm text-red-600">{state.errors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 block w-full rounded-md border p-2"
        />
        {state.errors?.email && (
          <p className="mt-1 text-sm text-red-600">{state.errors.email[0]}</p>
        )}
      </div>

      {state.errors?._form && (
        <p className="text-sm text-red-600">{state.errors._form[0]}</p>
      )}

      <SubmitButton>Create User</SubmitButton>
    </form>
  );
}
```

### Step 3: Create Submit Button with Loading State

```typescript
// components/submit-button.tsx
'use client';

import { useFormStatus } from 'react-dom';

interface SubmitButtonProps {
  children: React.ReactNode;
  className?: string;
}

export function SubmitButton({ children, className }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-md bg-blue-600 px-4 py-2 text-white 
        disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {pending ? 'Submitting...' : children}
    </button>
  );
}
```

### Step 4: Implement Optimistic Updates

```typescript
// app/todos/page.tsx
'use client';

import { useOptimistic } from 'react';
import { addTodo, deleteTodo } from '@/app/actions/todos';

interface Todo {
  id: string;
  title: string;
  completed: boolean;
}

export function TodoList({ todos }: { todos: Todo[] }) {
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (state, newTodo: Todo) => [...state, newTodo]
  );

  async function handleAddTodo(formData: FormData) {
    const title = formData.get('title') as string;
    
    // Optimistically add the todo
    addOptimisticTodo({
      id: crypto.randomUUID(),
      title,
      completed: false,
    });

    // Actually create on server
    await addTodo(formData);
  }

  return (
    <div>
      <form action={handleAddTodo}>
        <input name="title" placeholder="New todo" required />
        <button type="submit">Add</button>
      </form>

      <ul>
        {optimisticTodos.map((todo) => (
          <li key={todo.id}>
            {todo.title}
            <form action={deleteTodo}>
              <input type="hidden" name="id" value={todo.id} />
              <button type="submit">Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Step 5: Non-Form Server Actions

```typescript
// app/actions/posts.ts
'use server';

import { revalidateTag } from 'next/cache';

export async function likePost(postId: string) {
  await db.post.update({
    where: { id: postId },
    data: { likes: { increment: 1 } },
  });

  revalidateTag('posts');
}

export async function deletePost(postId: string) {
  await db.post.delete({
    where: { id: postId },
  });

  revalidateTag('posts');
}
```

```typescript
// components/like-button.tsx
'use client';

import { likePost } from '@/app/actions/posts';

export function LikeButton({ postId }: { postId: string }) {
  return (
    <button onClick={() => likePost(postId)}>
      Like
    </button>
  );
}
```

---

## Examples

### Example 1: Authentication Flow

```typescript
// app/actions/auth.ts
'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { signToken, verifyPassword } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type LoginState = {
  error?: string;
};

export async function login(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const validated = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!validated.success) {
    return { error: 'Invalid credentials' };
  }

  const user = await db.user.findUnique({
    where: { email: validated.data.email },
  });

  if (!user || !await verifyPassword(validated.data.password, user.password)) {
    return { error: 'Invalid email or password' };
  }

  const token = await signToken({ userId: user.id });
  
  cookies().set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });

  redirect('/dashboard');
}

export async function logout() {
  cookies().delete('session');
  redirect('/login');
}
```

### Example 2: File Upload

```typescript
// app/actions/upload.ts
'use server';

import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function uploadFile(formData: FormData) {
  const file = formData.get('file') as File;
  
  if (!file || file.size === 0) {
    return { error: 'No file provided' };
  }

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { error: 'Invalid file type' };
  }

  // Validate file size (5MB max)
  if (file.size > 5 * 1024 * 1024) {
    return { error: 'File too large (max 5MB)' };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const filename = `${Date.now()}-${file.name}`;
  const path = join(process.cwd(), 'public/uploads', filename);
  
  await writeFile(path, buffer);

  return { success: true, url: `/uploads/${filename}` };
}
```

---

## Edge Cases

### Case 1: Handling Network Errors

```typescript
export async function submitForm(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    await performAction(formData);
    return { success: true };
  } catch (error) {
    if (error instanceof NetworkError) {
      return { 
        error: 'Network error. Please check your connection.',
        retry: true 
      };
    }
    throw error; // Let error boundary handle
  }
}
```

### Case 2: Race Conditions

```typescript
// Use request deduplication
import { unstable_cache } from 'next/cache';

const getCachedUser = unstable_cache(
  async (id: string) => db.user.findUnique({ where: { id } }),
  ['user'],
  { revalidate: 60 }
);
```

---

## Troubleshooting

### Issue 1: Action Not Executing

**Symptom**: Form submits but nothing happens

**Solution**: Ensure `'use server'` directive is at the top of the file or function.

### Issue 2: Validation Errors Not Showing

**Symptom**: Form shows no errors after invalid submission

**Solution**: Use `useActionState` hook and return errors from the action.

### Issue 3: Redirect Not Working

**Symptom**: `redirect()` throws an error

**Solution**: `redirect()` throws internally, don't wrap in try-catch or call after returning.

---

## Best Practices

### 1. Always Validate Input

```typescript
// Good
const schema = z.object({ email: z.string().email() });
const result = schema.safeParse(Object.fromEntries(formData));

// Bad - trusting client input
const email = formData.get('email') as string;
```

### 2. Use Revalidation Strategically

```typescript
// Revalidate specific path
revalidatePath('/users');

// Revalidate by tag
revalidateTag('users');

// Don't over-revalidate
// Bad: revalidatePath('/');
```

### 3. Handle Errors Gracefully

```typescript
export async function action(state: State, formData: FormData) {
  try {
    await performAction(formData);
    return { success: true };
  } catch (error) {
    console.error('Action failed:', error);
    return { error: 'Something went wrong' };
  }
}
```

---

## Success Criteria

- [ ] Server Actions defined with `'use server'` directive
- [ ] Form validation with Zod schemas
- [ ] Loading states with `useFormStatus`
- [ ] Error handling returns user-friendly messages
- [ ] Cache revalidation after mutations
- [ ] Progressive enhancement (works without JS)

---

## References

- [Next.js Server Actions Docs](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [React useActionState](https://react.dev/reference/react/useActionState)
- [React useFormStatus](https://react.dev/reference/react-dom/hooks/useFormStatus)
