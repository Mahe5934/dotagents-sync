---
name: orm-selection-strategy
description: Decision matrix for selecting ORMs (Drizzle, Prisma, TypeORM, Kysely). Use when choosing a database access layer for your project.
license: Apache-2.0
compatibility: Node.js 18+, PostgreSQL, MySQL, SQLite
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [orm, decision, drizzle, prisma, typeorm, database]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# ORM Selection Strategy

## When to use this skill

Use this skill when choosing between ORMs for a new project or evaluating migration options.

**Trigger Keywords:**
ORM selection, Drizzle vs Prisma, which ORM, database access layer, TypeORM

## ORM Overview

### Drizzle
**Best for**: Type safety, SQL control, edge deployment
- SQL-first with TypeScript
- Minimal runtime overhead
- Works on edge runtimes
- Full SQL control

### Prisma
**Best for**: Rapid development, auto-generated types
- Schema-first design
- Generated client with types
- Visual data browser (Studio)
- Strong migrations

### Kysely
**Best for**: Type-safe SQL without ORM overhead
- Query builder only
- Maximum SQL control
- Minimal abstraction
- Great for complex queries

### TypeORM
**Best for**: Enterprise patterns, decorators
- ActiveRecord and DataMapper
- Decorator-based entities
- Mature ecosystem
- Complex relations

## Decision Matrix

| Factor | Drizzle | Prisma | Kysely | TypeORM |
|--------|---------|--------|--------|---------|
| Type Safety | 5 | 5 | 5 | 3 |
| SQL Control | 5 | 2 | 5 | 3 |
| Edge Runtime | 5 | 2 | 4 | 1 |
| Learning Curve | 3 | 5 | 3 | 3 |
| Bundle Size | 5 | 1 | 5 | 2 |
| Migrations | 4 | 5 | 3 | 4 |
| Relations | 4 | 5 | 3 | 5 |
| Tooling | 4 | 5 | 3 | 4 |

**Scale: 1-5 (5 = best)**

## Instructions

### Decision Tree

```
Need edge runtime compatibility?
├── YES → Drizzle or Kysely
└── NO → Continue

Prefer SQL or abstraction?
├── SQL-first → Drizzle or Kysely
└── Abstraction → Prisma

Need complex entity relations?
├── YES → Prisma or TypeORM
└── NO → Drizzle or Kysely

Team experience with decorators?
├── YES → TypeORM option
└── NO → Other options

Rapid prototyping priority?
├── YES → Prisma
└── NO → Based on other factors
```

## Examples

### Drizzle (SQL-first)

```typescript
const users = await db.select()
  .from(usersTable)
  .where(eq(usersTable.role, 'admin'));
```

### Prisma (Schema-first)

```typescript
const users = await prisma.user.findMany({
  where: { role: 'admin' }
});
```

### Kysely (Query Builder)

```typescript
const users = await db.selectFrom('users')
  .where('role', '=', 'admin')
  .selectAll()
  .execute();
```

## Best Practices

1. **Match team skills** - Consider learning curve
2. **Consider deployment** - Edge needs lightweight ORM
3. **Evaluate complexity** - Simple CRUD vs complex queries
4. **Check ecosystem** - Migrations, tooling, documentation

## References

- [Drizzle ORM](https://orm.drizzle.team)
- [Prisma](https://prisma.io)
- [Kysely](https://kysely.dev)
