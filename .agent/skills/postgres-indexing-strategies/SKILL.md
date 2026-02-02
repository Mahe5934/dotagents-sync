---
name: postgres-indexing-strategies
description: PostgreSQL indexing strategies for optimal query performance. Covers B-tree, hash, GIN, GiST indexes, partial indexes, and composite indexes. Use when optimizing database queries or designing high-performance schemas.
license: Apache-2.0
compatibility: PostgreSQL 14+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  category: database
  tags: [postgresql, indexing, performance, optimization, database]
allowed-tools: Bash(psql:*) Read Write
---

# PostgreSQL Indexing Strategies

## When to use this skill

Use when optimizing PostgreSQL query performance through proper index design and maintenance.

**Primary Use Cases:**
- Slow query optimization
- Schema design for high-performance applications
- Index selection for different query patterns
- Composite and partial index design

**Trigger Keywords:** PostgreSQL index, B-tree, GIN index, query optimization, EXPLAIN ANALYZE

## Instructions

### Step 1: Analyze Query Plans

```sql
-- Always start with EXPLAIN ANALYZE
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT * FROM orders WHERE customer_id = 123 AND status = 'pending';

-- Look for: Seq Scan (bad), Index Scan (good), Bitmap Index Scan (okay)
```

### Step 2: B-tree Indexes (Default)

```sql
-- Single column index
CREATE INDEX idx_orders_customer_id ON orders(customer_id);

-- Composite index (column order matters!)
CREATE INDEX idx_orders_customer_status ON orders(customer_id, status);

-- Descending for ORDER BY DESC queries
CREATE INDEX idx_orders_created_desc ON orders(created_at DESC);
```

### Step 3: Partial Indexes

```sql
-- Index only active records
CREATE INDEX idx_orders_pending ON orders(customer_id)
WHERE status = 'pending';

-- Index only non-null values
CREATE INDEX idx_users_email ON users(email)
WHERE email IS NOT NULL;

-- Much smaller index, faster queries for filtered data
```

### Step 4: GIN Indexes for Arrays/JSON

```sql
-- Array containment queries
CREATE INDEX idx_products_tags ON products USING GIN(tags);
SELECT * FROM products WHERE tags @> ARRAY['electronics'];

-- JSONB queries
CREATE INDEX idx_events_data ON events USING GIN(metadata jsonb_path_ops);
SELECT * FROM events WHERE metadata @> '{"type": "click"}';
```

### Step 5: Full-Text Search

```sql
-- Create text search index
CREATE INDEX idx_articles_search ON articles USING GIN(
  to_tsvector('english', title || ' ' || content)
);

-- Query with index
SELECT * FROM articles
WHERE to_tsvector('english', title || ' ' || content) @@ to_tsquery('postgresql & index');
```

### Step 6: Covering Indexes (Index-Only Scans)

```sql
-- Include columns in index to avoid table lookup
CREATE INDEX idx_orders_covering ON orders(customer_id)
INCLUDE (total, status, created_at);

-- Query can use index-only scan
SELECT total, status, created_at FROM orders WHERE customer_id = 123;
```

## Index Selection Guidelines

| Query Pattern | Index Type |
|--------------|------------|
| Equality (=) | B-tree |
| Range (<, >, BETWEEN) | B-tree |
| Pattern (LIKE 'abc%') | B-tree |
| Array containment (@>) | GIN |
| JSONB queries | GIN |
| Full-text search | GIN |
| Spatial data | GiST |

## Best Practices

1. **Index foreign keys** - Always index FK columns used in JOINs
2. **Composite order matters** - Most selective column first
3. **Partial indexes** - Use WHERE clause for filtered queries
4. **Avoid over-indexing** - Each index slows INSERT/UPDATE
5. **Maintain regularly** - REINDEX for bloated indexes

## Index Maintenance

```sql
-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read
FROM pg_stat_user_indexes
ORDER BY idx_scan ASC;

-- Find unused indexes
SELECT indexrelname, idx_scan FROM pg_stat_user_indexes
WHERE idx_scan = 0 AND indexrelname NOT LIKE '%pkey%';

-- Rebuild bloated index
REINDEX INDEX CONCURRENTLY idx_orders_customer_id;
```

## Success Criteria

- [ ] Queries use index scans instead of sequential scans
- [ ] No unused indexes consuming space
- [ ] Composite indexes match query patterns
- [ ] Partial indexes used for filtered queries

## References

- [PostgreSQL Index Types](https://www.postgresql.org/docs/current/indexes-types.html)
- [PostgreSQL Performance Tips](https://www.postgresql.org/docs/current/performance-tips.html)
