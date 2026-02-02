---
name: prisma-migrations
description: Manage database schema changes with Prisma Migrate. Covers migration workflows, team collaboration, production deployment, and troubleshooting. Use when evolving database schemas with Prisma.
license: Apache-2.0
compatibility: Prisma 5.x+, Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: prisma
  category: database
  runtime: nodejs
  platform: multi
  tags: [prisma, migrations, database, schema]
allowed-tools: Bash(npx:*) Bash(npm:*) Read Write
---

# Prisma Migrations

## When to use this skill

Use when managing database schema evolution with Prisma in development and production.

**Trigger Keywords:** Prisma migrate, database migrations, schema changes, migration history, prisma db push

## Prerequisites

```bash
npm install prisma @prisma/client
npx prisma init
```

## Instructions

### Step 1: Development Workflow

```bash
# After editing schema.prisma, create migration
npx prisma migrate dev --name add_user_role

# This:
# 1. Creates migration SQL file
# 2. Applies migration to dev database
# 3. Regenerates Prisma Client
```

### Step 2: Schema Changes

```prisma
// prisma/schema.prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  role      Role     @default(USER)  // New field
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role {
  USER
  ADMIN
  MODERATOR  // New enum value
}
```

### Step 3: Production Deployment

```bash
# Generate migration without applying (CI/CD)
npx prisma migrate deploy

# This applies pending migrations to production
# Does NOT generate new migrations
```

### Step 4: Migration Commands

```bash
# Create migration (development)
npx prisma migrate dev --name description

# Apply migrations (production)
npx prisma migrate deploy

# Reset database (development only!)
npx prisma migrate reset

# Check migration status
npx prisma migrate status

# Resolve failed migration
npx prisma migrate resolve --applied "migration_name"
```

### Step 5: Handling Data Migrations

```typescript
// prisma/migrations/[timestamp]_add_slug/migration.sql

-- Add column
ALTER TABLE "Post" ADD COLUMN "slug" TEXT;

-- Populate existing rows
UPDATE "Post" SET "slug" = LOWER(REPLACE("title", ' ', '-'));

-- Make non-nullable after population
ALTER TABLE "Post" ALTER COLUMN "slug" SET NOT NULL;
```

## Examples

### Example 1: Safe Column Rename

```prisma
// Step 1: Add new column
model User {
  id       String @id
  email    String @unique
  name     String
  fullName String?  // New column
}

// Step 2: Run migration, copy data
// Step 3: Remove old column in next migration
```

### Example 2: CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
- name: Run migrations
  run: npx prisma migrate deploy
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

## Troubleshooting

### Migration Drift
```bash
# Database differs from migration history
npx prisma migrate diff --from-migrations ./prisma/migrations --to-schema-datamodel ./prisma/schema.prisma

# Baseline existing database
npx prisma migrate resolve --applied "0_init"
```

### Failed Migration
```bash
# Mark as applied (if manually fixed)
npx prisma migrate resolve --applied "migration_name"

# Or rollback
npx prisma migrate resolve --rolled-back "migration_name"
```

---

## Edge Cases

### Case 1: Squashing Migrations

```bash
# Reset migrations for fresh start (development only)
rm -rf prisma/migrations
npx prisma migrate dev --name init
```

### Case 2: Seeding After Migration

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin',
      role: 'ADMIN',
    },
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

```json
// package.json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

### Case 3: Multi-Database Migrations

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
  previewFeatures = ["multiSchema"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  schemas  = ["public", "analytics"]
}

model User {
  id    String @id
  @@schema("public")
}

model Event {
  id    String @id
  @@schema("analytics")
}
```

---

## Best Practices

1. **One change per migration** - Easier to debug and rollback
2. **Test migrations** - Run in staging before production
3. **Backup before deploy** - Always have a rollback plan
4. **Never edit applied migrations** - Create new migrations instead

## Success Criteria

- [ ] Migrations created for schema changes
- [ ] Production deployments use `migrate deploy`
- [ ] Migration history tracked in version control
- [ ] Data migrations handled safely

## References

- [Prisma Migrate](https://www.prisma.io/docs/concepts/components/prisma-migrate)
