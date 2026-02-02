---
name: tanstack-query-server-state
description: Manage server state with TanStack Query (React Query). Covers data fetching, caching, background updates, and pagination. Use when fetching, caching, and synchronizing server data in React applications.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires React 18+ and @tanstack/react-query 5.x.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: react
  category: frontend
  runtime: nodejs
  platform: multi
  tags: [tanstack-query, react-query, data-fetching, caching, server-state, async]
allowed-tools: Bash(npm:*) Read Write
---

# TanStack Query Server State Management

## When to use this skill

Use this skill when managing server-fetched data in React applications with automatic caching, background updates, and synchronization.

**Primary Use Cases:**
- Fetching and caching API data
- Implementing pagination and infinite scroll
- Real-time data synchronization
- Optimistic updates for mutations
- Parallel and dependent queries

**Trigger Keywords:**
TanStack Query, React Query, data fetching, useQuery, useMutation, caching, server state, stale-while-revalidate, prefetching

**Applicable Situations:**
- **Data-driven UIs**: Product listings, user profiles, dashboards
- **Real-time updates**: Content that needs periodic refresh
- **Form submissions**: Creating, updating, deleting resources
- **Pagination**: Paginated lists and infinite scroll
- **Dependent data**: Queries that depend on other query results

**Related Skills:**
- `zustand-global-state` - Client-side state
- `tanstack-query-optimistic-updates` - Optimistic mutation patterns
- `react-19-hooks-patterns` - React hooks integration

**When NOT to use:**
- Static content that never changes
- Client-only state (use Zustand or useState)
- Real-time WebSocket data (use custom hooks)

---

## Prerequisites

### Required Packages

```bash
npm install @tanstack/react-query@5
```

---

## Instructions

### Step 1: Set Up Query Client Provider

```tsx
// app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

```tsx
// app/layout.tsx
import Providers from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### Step 2: Create Query Hooks

```tsx
// hooks/useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface User {
  id: string;
  name: string;
  email: string;
}

// Query keys for cache management
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: Record<string, string>) =>
    [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

// Fetch functions
async function fetchUsers(): Promise<User[]> {
  const response = await fetch('/api/users');
  if (!response.ok) throw new Error('Failed to fetch users');
  return response.json();
}

async function fetchUser(id: string): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) throw new Error('Failed to fetch user');
  return response.json();
}

// Query hooks
export function useUsers() {
  return useQuery({
    queryKey: userKeys.lists(),
    queryFn: fetchUsers,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => fetchUser(id),
    enabled: !!id, // Only fetch if id exists
  });
}

// Mutation hook
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newUser: Omit<User, 'id'>) => {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });
      if (!response.ok) throw new Error('Failed to create user');
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch users list
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
```

### Step 3: Use Queries in Components

```tsx
// components/UserList.tsx
'use client';

import { useUsers, useCreateUser } from '@/hooks/useUsers';

export default function UserList() {
  const { data: users, isLoading, error, refetch } = useUsers();
  const createUser = useCreateUser();

  if (isLoading) return <div>Loading users...</div>;
  if (error) return <div>Error: {error.message}</div>;

  const handleCreateUser = () => {
    createUser.mutate(
      { name: 'New User', email: 'new@example.com' },
      {
        onSuccess: (newUser) => {
          console.log('Created user:', newUser);
        },
        onError: (error) => {
          console.error('Failed to create user:', error);
        },
      }
    );
  };

  return (
    <div>
      <button onClick={() => refetch()}>Refresh</button>
      <button onClick={handleCreateUser} disabled={createUser.isPending}>
        {createUser.isPending ? 'Creating...' : 'Add User'}
      </button>

      <ul>
        {users?.map((user) => (
          <li key={user.id}>
            {user.name} ({user.email})
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Step 4: Implement Pagination

```tsx
// hooks/usePaginatedPosts.ts
import { useQuery, keepPreviousData } from '@tanstack/react-query';

interface Post {
  id: string;
  title: string;
}

interface PaginatedResponse {
  posts: Post[];
  totalPages: number;
  currentPage: number;
}

async function fetchPosts(page: number): Promise<PaginatedResponse> {
  const response = await fetch(`/api/posts?page=${page}&limit=10`);
  return response.json();
}

export function usePaginatedPosts(page: number) {
  return useQuery({
    queryKey: ['posts', 'list', page],
    queryFn: () => fetchPosts(page),
    placeholderData: keepPreviousData, // Keep previous data while fetching
  });
}
```

```tsx
// components/PostList.tsx
'use client';

import { useState } from 'react';
import { usePaginatedPosts } from '@/hooks/usePaginatedPosts';

export default function PostList() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isPlaceholderData } = usePaginatedPosts(page);

  return (
    <div className={isPlaceholderData ? 'opacity-50' : ''}>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <>
          <ul>
            {data?.posts.map((post) => (
              <li key={post.id}>{post.title}</li>
            ))}
          </ul>

          <div>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </button>
            <span>
              Page {data?.currentPage} of {data?.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page === data?.totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
```

---

## Examples

### Example 1: Infinite Scroll

```tsx
import { useInfiniteQuery } from '@tanstack/react-query';

export function useInfinitePosts() {
  return useInfiniteQuery({
    queryKey: ['posts', 'infinite'],
    queryFn: async ({ pageParam }) => {
      const response = await fetch(`/api/posts?cursor=${pageParam}&limit=10`);
      return response.json();
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: '',
  });
}

// In component
function InfinitePostList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfinitePosts();

  return (
    <div>
      {data?.pages.map((page) =>
        page.posts.map((post) => <PostCard key={post.id} post={post} />)
      )}
      <button
        onClick={() => fetchNextPage()}
        disabled={!hasNextPage || isFetchingNextPage}
      >
        {isFetchingNextPage ? 'Loading...' : 'Load More'}
      </button>
    </div>
  );
}
```

---

## Best Practices

### 1. Use Query Key Factories

Organize query keys with factory functions for consistency and type safety.

### 2. Configure Sensible Defaults

Set appropriate `staleTime` and `gcTime` based on data freshness needs.

### 3. Handle Loading and Error States

Always handle `isLoading`, `isError`, and provide appropriate UI feedback.

---

## Success Criteria

- [ ] Query client configured with appropriate defaults
- [ ] Query keys organized with factory pattern
- [ ] Loading and error states handled
- [ ] Cache invalidation on mutations

---

## References

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Query Key Best Practices](https://tanstack.com/query/latest/docs/react/guides/query-keys)
