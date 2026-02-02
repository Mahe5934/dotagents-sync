---
name: postgres-query-optimization
description: Optimize PostgreSQL queries for performance. Covers EXPLAIN analysis, index optimization, query rewriting, and common anti-patterns. Use when queries are slow or need optimization.
license: Apache-2.0
compatibility: PostgreSQL 14+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: postgres
  category: database
  runtime: multi
  platform: multi
  tags: [postgres, query, optimization, explain, performance, indexes]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# PostgreSQL Query Optimization

## When to use this skill

Use this skill when PostgreSQL queries are slow and need performance optimization.

**Trigger Keywords:**
slow query, query optimization, EXPLAIN, index, PostgreSQL performance, query plan

## Instructions

### Step 1: Analyze with EXPLAIN

```sql
-- Basic explain
EXPLAIN SELECT * FROM users WHERE email = 'test@example.com';

-- With execution stats
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT * FROM users WHERE email = 'test@example.com';

-- JSON format for tools
EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
SELECT * FROM posts WHERE author_id = '...'::uuid;
```

### Step 2: Understand the Query Plan

```
Seq Scan on users  (cost=0.00..25.00 rows=1 width=100)
  Filter: (email = 'test@example.com'::text)
```

**Key Indicators:**
- `Seq Scan` = Full table scan (usually bad)
- `Index Scan` = Using index (good)
- `Bitmap Index Scan` = Using index with bitmap (good for multiple conditions)
- `cost` = Estimated cost (lower is better)
- `rows` = Estimated rows returned

### Step 3: Add Missing Indexes

```sql
-- Index for equality lookups
CREATE INDEX idx_users_email ON users(email);

-- Composite index for multi-column queries
CREATE INDEX idx_posts_author_status ON posts(author_id, status);

-- Partial index for common filters
CREATE INDEX idx_posts_published ON posts(published_at)
  WHERE status = 'published';

-- Expression index
CREATE INDEX idx_users_email_lower ON users(LOWER(email));
```

### Step 4: Optimize Common Patterns

```sql
-- BAD: Function on indexed column
SELECT * FROM users WHERE LOWER(email) = 'test@example.com';

-- GOOD: Use expression index or store lowercase
CREATE INDEX idx_users_email_lower ON users(LOWER(email));

-- BAD: OR on different columns
SELECT * FROM posts WHERE author_id = $1 OR category_id = $2;

-- GOOD: Use UNION
SELECT * FROM posts WHERE author_id = $1
UNION
SELECT * FROM posts WHERE category_id = $2;

-- BAD: SELECT * with many columns
SELECT * FROM users;

-- GOOD: Select only needed columns
SELECT id, email, name FROM users;
```

### Step 5: Pagination Optimization

```sql
-- BAD: OFFSET for deep pages
SELECT * FROM posts ORDER BY created_at DESC LIMIT 20 OFFSET 10000;

-- GOOD: Keyset pagination
SELECT * FROM posts 
WHERE created_at < $1  -- cursor from previous page
ORDER BY created_at DESC 
LIMIT 20;
```

## Examples

### Example 1: N+1 Query Fix

```sql
-- BAD: Multiple queries in loop
-- SELECT * FROM users WHERE id = $1 (repeated N times)

-- GOOD: Single query with IN
SELECT * FROM users WHERE id = ANY($1::uuid[]);

-- GOOD: JOIN approach
SELECT p.*, u.name as author_name
FROM posts p
JOIN users u ON p.author_id = u.id
WHERE p.status = 'published';
```

### Example 2: Count Optimization

```sql
-- BAD: Exact count on large tables
SELECT COUNT(*) FROM posts;

-- GOOD: Approximate count
SELECT reltuples::bigint FROM pg_class WHERE relname = 'posts';

-- GOOD: Count with limit check
SELECT EXISTS(SELECT 1 FROM posts WHERE author_id = $1);
```

## Best Practices

1. **Always EXPLAIN slow queries** - Understand before optimizing
2. **Index foreign keys** - Essential for JOIN performance
3. **Avoid SELECT *** - Fetch only needed columns
4. **Use keyset pagination** - Avoid OFFSET for deep pages
5. **Batch operations** - Use ANY/IN instead of loops

## Success Criteria

- [ ] No Seq Scan on large tables in common queries
- [ ] All JOINs use indexes
- [ ] Pagination uses keyset method
- [ ] Query time within acceptable limits

## References

- [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html)
- [PostgreSQL Indexes](https://www.postgresql.org/docs/current/indexes.html)
