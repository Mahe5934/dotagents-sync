---
name: tanstack-query-optimistic-updates
description: Implement optimistic updates with TanStack Query for instant UI feedback. Covers cache manipulation, rollback on failure, and mutation lifecycle hooks. Use when building responsive UIs that update immediately before server confirmation.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+ and @tanstack/react-query 5.x.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [tanstack-query, optimistic-updates, mutations, cache, react-query]
allowed-tools: Bash(npm:*) Read Write
---

# TanStack Query Optimistic Updates

## When to use this skill

Use this skill for implementing optimistic updates that provide instant UI feedback before server confirmation, with automatic rollback on failure.

**Primary Use Cases:**
- Like/favorite buttons that respond instantly
- Inline editing with immediate feedback
- Adding/removing items from lists
- Toggle switches and checkboxes
- Form submissions with instant reflection

**Trigger Keywords:**
Optimistic updates, instant feedback, cache manipulation, rollback, onMutate, useMutation, optimistic UI, TanStack Query mutations

**Related Skills:**
- `tanstack-query-server-state` - Base query patterns
- `zustand-global-state` - Client state management

---

## Instructions

### Step 1: Basic Optimistic Update Pattern

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export function useToggleTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (todoId: string) => {
      const response = await fetch(`/api/todos/${todoId}/toggle`, {
        method: 'PATCH',
      });
      return response.json();
    },

    // Called immediately before mutationFn
    onMutate: async (todoId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['todos'] });

      // Snapshot previous value
      const previousTodos = queryClient.getQueryData<Todo[]>(['todos']);

      // Optimistically update cache
      queryClient.setQueryData<Todo[]>(['todos'], (old) =>
        old?.map((todo) =>
          todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
        )
      );

      // Return context with rollback value
      return { previousTodos };
    },

    // On error, rollback to previous value
    onError: (err, todoId, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
    },

    // After success or error, refetch to ensure sync
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
}
```

### Step 2: Optimistic Create with Temporary IDs

```tsx
export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newTodo: { text: string }) => {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });
      return response.json();
    },

    onMutate: async (newTodo) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });

      const previousTodos = queryClient.getQueryData<Todo[]>(['todos']);

      // Add optimistic todo with temporary ID
      const optimisticTodo: Todo = {
        id: `temp-${Date.now()}`,
        text: newTodo.text,
        completed: false,
      };

      queryClient.setQueryData<Todo[]>(['todos'], (old) => [
        ...(old || []),
        optimisticTodo,
      ]);

      return { previousTodos, optimisticTodo };
    },

    onSuccess: (data, variables, context) => {
      // Replace temp todo with real one
      queryClient.setQueryData<Todo[]>(['todos'], (old) =>
        old?.map((todo) =>
          todo.id === context?.optimisticTodo.id ? data : todo
        )
      );
    },

    onError: (err, newTodo, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
    },
  });
}
```

### Step 3: Optimistic Delete with Visual Feedback

```tsx
export function useDeleteTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (todoId: string) => {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Delete failed');
    },

    onMutate: async (todoId) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });

      const previousTodos = queryClient.getQueryData<Todo[]>(['todos']);

      // Optimistically remove from list
      queryClient.setQueryData<Todo[]>(['todos'], (old) =>
        old?.filter((todo) => todo.id !== todoId)
      );

      return { previousTodos };
    },

    onError: (err, todoId, context) => {
      // Restore on failure
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
}
```

---

## Examples

### Example: Like Button with Optimistic Toggle

```tsx
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

interface Post {
  id: string;
  title: string;
  likes: number;
  isLikedByUser: boolean;
}

export function useLikePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
      });
      return response.json();
    },

    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ['posts', postId] });

      const previousPost = queryClient.getQueryData<Post>(['posts', postId]);

      queryClient.setQueryData<Post>(['posts', postId], (old) =>
        old
          ? {
              ...old,
              likes: old.isLikedByUser ? old.likes - 1 : old.likes + 1,
              isLikedByUser: !old.isLikedByUser,
            }
          : old
      );

      return { previousPost };
    },

    onError: (err, postId, context) => {
      if (context?.previousPost) {
        queryClient.setQueryData(['posts', postId], context.previousPost);
      }
    },
  });
}

// Component
function LikeButton({ postId, likes, isLiked }: {
  postId: string;
  likes: number;
  isLiked: boolean;
}) {
  const likeMutation = useLikePost();

  return (
    <button
      onClick={() => likeMutation.mutate(postId)}
      className={isLiked ? 'text-red-500' : 'text-gray-400'}
    >
      {isLiked ? '❤️' : '🤍'} {likes}
    </button>
  );
}
```

---

## Best Practices

### 1. Always Return Rollback Context

Return previous state from `onMutate` to enable rollback in `onError`.

### 2. Cancel Outgoing Queries

Use `cancelQueries` to prevent race conditions with in-flight requests.

### 3. Invalidate on Settled

Always invalidate queries in `onSettled` to ensure eventual consistency.

---

## Success Criteria

- [ ] UI updates immediately on user action
- [ ] Failed mutations rollback gracefully
- [ ] Cache stays consistent with server
- [ ] No race conditions between updates

---

## References

- [TanStack Query Optimistic Updates](https://tanstack.com/query/latest/docs/react/guides/optimistic-updates)
