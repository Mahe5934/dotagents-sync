---
name: database-selection
description: Decision matrix for selecting databases (PostgreSQL, SQLite, MySQL, MongoDB). Use when choosing database technology for your project.
license: Apache-2.0
compatibility: All database types
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: meta
  runtime: multi
  platform: multi
  tags: [database, decision, postgres, sqlite, mysql, mongo]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Database Selection

## When to use this skill

Use this skill when choosing a database for a new project or evaluating alternatives.

**Trigger Keywords:**
database selection, which database, Postgres vs MySQL, SQLite vs Postgres, MongoDB

## Database Overview

### PostgreSQL
**Best for**: Complex queries, ACID, JSON support
- Full SQL compliance
- JSONB for document patterns
- Extensions (PostGIS, pg_vector)
- Enterprise-grade

### SQLite
**Best for**: Embedded, local-first, edge
- Zero configuration
- Single file database
- Perfect for edge/embedded
- Lightweight

### MySQL/MariaDB
**Best for**: Web applications, read-heavy
- Wide hosting support
- Good read performance
- Replication options
- Legacy compatibility

### MongoDB
**Best for**: Flexible schemas, documents
- Schema-less documents
- Horizontal scaling
- Aggregation pipeline
- Real-time features

## Decision Matrix

| Factor | PostgreSQL | SQLite | MySQL | MongoDB |
|--------|-----------|--------|-------|---------|
| ACID | 5 | 5 | 4 | 3 |
| Scalability | 5 | 2 | 4 | 5 |
| Edge/Embedded | 2 | 5 | 1 | 1 |
| Hosting Options | 5 | 3 | 5 | 4 |
| Complex Queries | 5 | 4 | 4 | 3 |
| Flexible Schema | 4 | 3 | 2 | 5 |
| Serverless | 4 | 5 | 3 | 4 |
| Cost | 4 | 5 | 4 | 3 |

**Scale: 1-5 (5 = best)**

## Instructions

### Decision Tree

```
Is this an embedded/local-first app?
├── YES → SQLite (or Turso for sync)
└── NO → Continue

Need flexible/document schemas?
├── YES → MongoDB or PostgreSQL (JSONB)
└── NO → Continue

Need horizontal read scaling?
├── YES → MongoDB or MySQL replicas
└── NO → Continue

Need complex SQL queries?
├── YES → PostgreSQL
└── NO → MySQL or PostgreSQL

Serverless/edge deployment?
├── YES → Neon (Postgres) or Turso (SQLite)
└── NO → Based on other factors
```

## Serverless Options

| Database | Serverless Provider |
|----------|-------------------|
| PostgreSQL | Neon, Supabase, PlanetScale |
| SQLite | Turso (libSQL) |
| MySQL | PlanetScale |
| Redis | Upstash |
| MongoDB | MongoDB Atlas |

## Best Practices

1. **Start with PostgreSQL** - Most versatile choice
2. **Use SQLite for local** - Simple, fast, reliable
3. **Consider serverless** - Neon, Turso for scaling
4. **Match data model** - Relational vs document

## References

- [PostgreSQL](https://www.postgresql.org)
- [SQLite](https://sqlite.org)
- [Neon](https://neon.tech)
- [Turso](https://turso.tech)
