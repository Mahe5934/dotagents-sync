---
name: drizzle-query-building
description: Build type-safe database queries with Drizzle ORM. Covers select, insert, update, delete operations, joins, subqueries, and advanced query patterns. Use when writing complex Drizzle queries.
license: Apache-2.0
compatibility: Drizzle ORM 0.29+, TypeScript 5+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: database
  tags: [drizzle, orm, queries, typescript, database]
allowed-tools: Bash(npm:*) Read Write
---

# Drizzle Query Building

## When to use this skill

Use when building type-safe database queries with Drizzle ORM's query builder.

**Primary Use Cases:**
- Complex SELECT queries with joins
- Conditional query building
- Aggregations and grouping
- Subqueries and CTEs

**Trigger Keywords:** Drizzle query, Drizzle select, Drizzle join, Drizzle where, query builder

## Prerequisites

```bash
npm install drizzle-orm postgres
```

## Instructions

### Step 1: Basic Queries

```typescript
import { db } from './connection';
import { users, posts } from './schema';
import { eq, and, or, gt, lt, gte, lte, ne, like, ilike, isNull, isNotNull, inArray, notInArray, between, sql } from 'drizzle-orm';

// Select all
const allUsers = await db.select().from(users);

// Select specific columns
const names = await db.select({ id: users.id, name: users.name }).from(users);

// With WHERE
const activeUsers = await db.select().from(users).where(eq(users.status, 'active'));

// Multiple conditions
const filtered = await db.select().from(users).where(
  and(
    eq(users.role, 'admin'),
    gt(users.createdAt, new Date('2024-01-01'))
  )
);
```

### Step 2: Ordering and Pagination

```typescript
import { desc, asc } from 'drizzle-orm';

const paginated = await db
  .select()
  .from(users)
  .orderBy(desc(users.createdAt))
  .limit(20)
  .offset(40); // Page 3
```

### Step 3: Joins

```typescript
// Inner join
const postsWithAuthors = await db
  .select({
    post: posts,
    authorName: users.name
  })
  .from(posts)
  .innerJoin(users, eq(posts.authorId, users.id));

// Left join
const usersWithPosts = await db
  .select({
    user: users,
    post: posts
  })
  .from(users)
  .leftJoin(posts, eq(users.id, posts.authorId));
```

### Step 4: Aggregations

```typescript
import { count, sum, avg, min, max } from 'drizzle-orm';

// Count
const totalUsers = await db.select({ count: count() }).from(users);

// Group by with aggregation
const postsByAuthor = await db
  .select({
    authorId: posts.authorId,
    postCount: count(posts.id)
  })
  .from(posts)
  .groupBy(posts.authorId);

// Having clause
const prolificAuthors = await db
  .select({
    authorId: posts.authorId,
    postCount: count(posts.id)
  })
  .from(posts)
  .groupBy(posts.authorId)
  .having(gt(count(posts.id), 10));
```

### Step 5: Subqueries

```typescript
// Subquery in WHERE
const subquery = db.select({ id: posts.authorId }).from(posts).where(eq(posts.published, true));
const authorsWithPublished = await db
  .select()
  .from(users)
  .where(inArray(users.id, subquery));

// Subquery in SELECT
const sq = db.$with('sq').as(
  db.select({ authorId: posts.authorId, count: count() }).from(posts).groupBy(posts.authorId)
);

const usersWithCount = await db
  .with(sq)
  .select({ user: users, postCount: sq.count })
  .from(users)
  .leftJoin(sq, eq(users.id, sq.authorId));
```

### Step 6: Insert, Update, Delete

```typescript
// Insert
const [newUser] = await db.insert(users).values({
  email: 'user@example.com',
  name: 'John'
}).returning();

// Batch insert
await db.insert(users).values([
  { email: 'a@example.com', name: 'Alice' },
  { email: 'b@example.com', name: 'Bob' }
]);

// Update
await db.update(users).set({ name: 'Updated' }).where(eq(users.id, 'uuid'));

// Delete
await db.delete(users).where(eq(users.id, 'uuid'));

// Upsert (on conflict)
await db.insert(users).values({ email: 'user@example.com', name: 'John' })
  .onConflictDoUpdate({
    target: users.email,
    set: { name: 'John Updated' }
  });
```

### Step 7: Dynamic Queries

```typescript
function findUsers(filters: { name?: string; status?: string; role?: string }) {
  const conditions = [];
  
  if (filters.name) conditions.push(ilike(users.name, `%${filters.name}%`));
  if (filters.status) conditions.push(eq(users.status, filters.status));
  if (filters.role) conditions.push(eq(users.role, filters.role));

  return db
    .select()
    .from(users)
    .where(conditions.length ? and(...conditions) : undefined);
}
```

## Best Practices

1. **Use returning()** - Get inserted/updated records
2. **Dynamic conditions** - Build WHERE clauses conditionally
3. **Type safety** - Let TypeScript infer types from schema
4. **Use transactions** - Wrap related operations

## Success Criteria

- [ ] Queries are type-safe
- [ ] Joins used appropriately
- [ ] Pagination implemented correctly
- [ ] Dynamic filters work correctly

## References

- [Drizzle Query Builder](https://orm.drizzle.team/docs/select)
- [Drizzle Operators](https://orm.drizzle.team/docs/operators)
