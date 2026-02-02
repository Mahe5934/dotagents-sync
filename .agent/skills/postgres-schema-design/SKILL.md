---
name: postgres-schema-design
description: Design PostgreSQL schemas for performance and maintainability. Covers normalization, constraints, relationships, and schema evolution. Use when designing database schemas for production applications.
license: Apache-2.0
compatibility: PostgreSQL 14+, works with any PostgreSQL client
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: postgres
  category: database
  runtime: multi
  platform: multi
  tags: [postgres, schema, database, design, normalization]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# PostgreSQL Schema Design

## When to use this skill

Use this skill when designing PostgreSQL database schemas for new applications or refactoring existing schemas.

**Primary Use Cases:**
- New application database design
- Schema refactoring
- Performance optimization
- Multi-tenant architecture

**Trigger Keywords:**
Postgres schema, database design, normalization, foreign keys, constraints, PostgreSQL tables

## Instructions

### Step 1: Core Tables with Proper Types

```sql
-- Use appropriate data types
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Use TIMESTAMPTZ for timestamps (timezone aware)
-- Use UUID for distributed-safe IDs
-- Use JSONB for flexible metadata
-- Use CHECK constraints for enums
```

### Step 2: Relationships and Foreign Keys

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Junction table for many-to-many
CREATE TABLE post_tags (
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);
```

### Step 3: Indexes for Performance

```sql
-- Index foreign keys
CREATE INDEX idx_posts_author_id ON posts(author_id);

-- Composite index for common queries
CREATE INDEX idx_posts_status_published ON posts(status, published_at DESC)
  WHERE status = 'published';

-- GIN index for JSONB
CREATE INDEX idx_users_metadata ON users USING GIN (metadata);

-- Partial index for active records
CREATE INDEX idx_users_active ON users(email) WHERE deleted_at IS NULL;
```

### Step 4: Soft Deletes Pattern

```sql
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMPTZ;

-- View for active users only
CREATE VIEW active_users AS
  SELECT * FROM users WHERE deleted_at IS NULL;

-- Unique constraint that allows duplicate emails for deleted users
CREATE UNIQUE INDEX idx_users_email_active ON users(email) WHERE deleted_at IS NULL;
```

### Step 5: Audit Columns

```sql
-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

## Examples

### Example 1: E-commerce Schema

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  inventory_count INTEGER NOT NULL DEFAULT 0 CHECK (inventory_count >= 0),
  attributes JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'pending',
  total_cents INTEGER NOT NULL,
  shipping_address JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL
);
```

### Example 2: Multi-tenant Schema

```sql
-- Tenant isolation using RLS
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subdomain TEXT NOT NULL UNIQUE
);

CREATE TABLE tenant_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  email TEXT NOT NULL,
  UNIQUE (tenant_id, email)
);

-- Enable RLS
ALTER TABLE tenant_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON tenant_users
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

## Best Practices

1. **Use UUIDs for IDs** - Better for distributed systems
2. **Always use TIMESTAMPTZ** - Avoid timezone bugs
3. **Index foreign keys** - Required for JOIN performance
4. **Use constraints** - Enforce data integrity at DB level
5. **Add audit columns** - created_at, updated_at on all tables

## Success Criteria

- [ ] All tables have primary keys
- [ ] Foreign keys have indexes
- [ ] Appropriate constraints added
- [ ] Timestamps use TIMESTAMPTZ
- [ ] Common queries have indexes

## References

- [PostgreSQL Data Types](https://www.postgresql.org/docs/current/datatype.html)
- [PostgreSQL Indexes](https://www.postgresql.org/docs/current/indexes.html)
