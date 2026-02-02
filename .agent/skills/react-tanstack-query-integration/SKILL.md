---
name: react-tanstack-query-integration
description: Integrate TanStack Query (React Query) with React applications for server state management. Covers queries, mutations, caching, and optimistic updates. Use when fetching, caching, and synchronizing server data in React applications.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+, TanStack Query v5+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: integration
  runtime: multi
  platform: multi
  tags: [react, tanstack-query, react-query, data-fetching, caching]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# React TanStack Query Integration

## When to use this skill

Use this skill when integrating TanStack Query for server state management in React.

**Primary Use Cases:**
- Fetching and caching API data
- Managing loading and error states
- Optimistic updates for mutations
- Infinite scrolling and pagination

**Trigger Keywords**: 
React Query, TanStack Query, useQuery, useMutation, data fetching, caching, server state

**Related Skills**:
- `tanstack-query-server-state` - Advanced patterns
- `tanstack-query-optimistic-updates` - Optimistic UI

---

## Prerequisites

```bash
npm install @tanstack/react-query@^5.0.0
npm install @tanstack/react-query-devtools  # Optional
```

---

## Instructions

### Step 1: Set Up Provider

```tsx
// app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
        gcTime: 10 * 60 * 1000, // 10 minutes
        retry: 1,
        refetchOnWindowFocus: false
      }
    }
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

### Step 2: Create Query Hooks

```typescript
// hooks/useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then(r => r.data)
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ['users', id],
    queryFn: () => api.get(`/users/${id}`).then(r => r.data),
    enabled: !!id
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateUserInput) => api.post('/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });
}
```

### Step 3: Use in Components

```tsx
// components/UserList.tsx
import { useUsers, useCreateUser } from '@/hooks/useUsers';

export function UserList() {
  const { data: users, isLoading, error } = useUsers();
  const createUser = useCreateUser();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <ul>
        {users?.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
      <button
        onClick={() => createUser.mutate({ name: 'New User' })}
        disabled={createUser.isPending}
      >
        {createUser.isPending ? 'Creating...' : 'Create User'}
      </button>
    </div>
  );
}
```

---

## Examples

### Example 1: Optimistic Updates

```typescript
export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }) => api.patch(`/users/${id}`, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['users', id] });
      const previous = queryClient.getQueryData(['users', id]);
      queryClient.setQueryData(['users', id], (old) => ({ ...old, ...data }));
      return { previous };
    },
    onError: (err, { id }, context) => {
      queryClient.setQueryData(['users', id], context?.previous);
    },
    onSettled: (_, __, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['users', id] });
    }
  });
}
```

### Example 2: Infinite Scroll

```typescript
export function useInfiniteUsers() {
  return useInfiniteQuery({
    queryKey: ['users', 'infinite'],
    queryFn: ({ pageParam }) => api.get(`/users?cursor=${pageParam}`),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor
  });
}
```

---

## Troubleshooting

### Issue: Stale Data After Mutation

Ensure `invalidateQueries` is called with correct query key.

### Issue: Too Many Re-fetches

Adjust `staleTime` and disable `refetchOnWindowFocus`.

---

## Success Criteria

- [ ] Queries fetch and cache data correctly
- [ ] Mutations invalidate related queries
- [ ] Loading and error states are handled
- [ ] DevTools show query status

---

## References

- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [tanstack-query-server-state](../tanstack-query-server-state/SKILL.md)
