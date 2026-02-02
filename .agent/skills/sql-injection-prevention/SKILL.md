---
name: sql-injection-prevention
description: Prevent SQL injection attacks in Node.js applications. Covers parameterized queries, ORM safety, input validation, and security testing. Use when handling user input in database queries.
license: Apache-2.0
compatibility: Node.js 18+, any SQL database.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [security, sql-injection, database, validation]
allowed-tools: Bash(npm:*) Read Write
---

# SQL Injection Prevention

## When to use this skill

Use when building applications that execute SQL queries with user-provided input.

**Trigger Keywords:** SQL injection, parameterized queries, prepared statements, database security, input sanitization

## Prerequisites

```bash
npm install pg  # or mysql2, better-sqlite3
```

## Instructions

### Step 1: Use Parameterized Queries

```typescript
// VULNERABLE - Never do this
const query = `SELECT * FROM users WHERE email = '${email}'`;

// SAFE - Parameterized query
import { Pool } from 'pg';
const pool = new Pool();

async function getUserByEmail(email: string) {
  const result = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0];
}

// MySQL example
import mysql from 'mysql2/promise';

async function getUser(id: string) {
  const [rows] = await connection.execute(
    'SELECT * FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
}
```

### Step 2: Use ORM Safely

```typescript
// Prisma - Safe by default
const user = await prisma.user.findUnique({
  where: { email: userInput }
});

// Drizzle - Safe by default
const user = await db.select().from(users).where(eq(users.email, userInput));

// DANGER: Raw queries need parameterization
const result = await prisma.$queryRaw`
  SELECT * FROM users WHERE email = ${email}
`;  // Tagged template = safe

// VULNERABLE
const result = await prisma.$queryRawUnsafe(
  `SELECT * FROM users WHERE email = '${email}'`  // NEVER
);
```

### Step 3: Validate and Sanitize Input

```typescript
import { z } from 'zod';

const userQuerySchema = z.object({
  email: z.string().email(),
  limit: z.coerce.number().min(1).max(100).default(10),
  orderBy: z.enum(['created_at', 'name', 'email']),
  order: z.enum(['asc', 'desc']).default('desc'),
});

function buildQuery(input: unknown) {
  const validated = userQuerySchema.parse(input);
  
  // Safe - column names from whitelist, values parameterized
  return {
    text: `SELECT * FROM users WHERE email = $1 
           ORDER BY ${validated.orderBy} ${validated.order} 
           LIMIT $2`,
    values: [validated.email, validated.limit],
  };
}
```

### Step 4: Whitelist Dynamic Identifiers

```typescript
const ALLOWED_COLUMNS = ['id', 'name', 'email', 'created_at'] as const;
const ALLOWED_TABLES = ['users', 'posts', 'comments'] as const;

function safeColumnName(column: string): string {
  if (!ALLOWED_COLUMNS.includes(column as any)) {
    throw new Error(`Invalid column: ${column}`);
  }
  return column;
}

// Usage
const orderBy = safeColumnName(userInput);
const query = `SELECT * FROM users ORDER BY ${orderBy}`;
```

## Edge Cases

### Case 1: Dynamic IN Clauses

```typescript
// Safe dynamic IN clause
function getUsersByIds(ids: string[]) {
  const placeholders = ids.map((_, i) => `$${i + 1}`).join(', ');
  return pool.query(
    `SELECT * FROM users WHERE id IN (${placeholders})`,
    ids
  );
}
```

### Case 2: LIKE Queries with User Input

```typescript
// Escape LIKE wildcards
function escapeForLike(input: string): string {
  return input.replace(/[%_\\]/g, '\\$&');
}

// Safe LIKE query
function searchUsers(term: string) {
  const safeTerm = escapeForLike(term);
  return pool.query(
    `SELECT * FROM users WHERE name LIKE $1`,
    [`%${safeTerm}%`]
  );
}
```

### Case 3: JSON Columns

```typescript
// Safe JSON query with PostgreSQL
const result = await pool.query(
  `SELECT * FROM users WHERE metadata->>'role' = $1`,
  [userInput]
);

// Safe JSONB containment
const result = await pool.query(
  `SELECT * FROM users WHERE metadata @> $1::jsonb`,
  [JSON.stringify({ role: userInput })]
);
```

---

## Examples

### Example 1: Secure Query Builder

```typescript
import { z } from 'zod';

type QueryConfig = {
  text: string;
  values: any[];
};

class SecureQueryBuilder {
  private filters: string[] = [];
  private values: any[] = [];
  private paramIndex = 1;

  where(column: string, operator: '=' | '>' | '<' | 'LIKE', value: any): this {
    const allowedColumns = ['id', 'email', 'name', 'created_at'];
    if (!allowedColumns.includes(column)) {
      throw new Error(`Invalid column: ${column}`);
    }
    
    this.filters.push(`${column} ${operator} $${this.paramIndex++}`);
    this.values.push(value);
    return this;
  }

  build(table: string): QueryConfig {
    const allowedTables = ['users', 'posts'];
    if (!allowedTables.includes(table)) {
      throw new Error(`Invalid table: ${table}`);
    }
    
    const whereClause = this.filters.length 
      ? ` WHERE ${this.filters.join(' AND ')}` 
      : '';
    
    return {
      text: `SELECT * FROM ${table}${whereClause}`,
      values: this.values,
    };
  }
}

// Usage
const query = new SecureQueryBuilder()
  .where('name', 'LIKE', '%test%')
  .where('created_at', '>', '2024-01-01')
  .build('users');
```

---

## Troubleshooting

### Issue 1: Detecting Injection in Existing Code

**Solution**: Audit all raw queries with regex:

```bash
# Find potentially vulnerable patterns
grep -r "SELECT.*\${" --include="*.ts" ./src
grep -r "INSERT.*\${" --include="*.ts" ./src
grep -r "\$queryRawUnsafe" --include="*.ts" ./src
```

### Issue 2: Third-Party Libraries

**Symptom**: Library requires raw SQL

**Solution**: Validate input before passing to library:

```typescript
const schema = z.object({
  column: z.enum(['id', 'name', 'email']),
  value: z.string(),
});

const validated = schema.parse(input);
unsafeLibrary.query(`SELECT * FROM users WHERE ${validated.column} = ?`, [validated.value]);
```

### Issue 3: Testing for SQL Injection

**Solution**: Use sqlmap or manual testing:

```bash
# Test with sqlmap
sqlmap -u "http://example.com/api/users?id=1" --dbs

# Manual test payloads
curl "http://example.com/api/users?id=1' OR '1'='1"
curl "http://example.com/api/users?id=1; DROP TABLE users;--"
```

---

## Best Practices

1. **Always use parameterized queries** - Never concatenate user input
2. **Validate input types** - Use Zod for schema validation
3. **Whitelist identifiers** - For column/table names
4. **Use ORM query builders** - They parameterize automatically
5. **Audit raw queries** - Review all `$queryRaw` usage
6. **Escape LIKE wildcards** - Prevent pattern matching attacks
7. **Test with injection payloads** - Verify protection works

---

## Success Criteria

- [ ] All queries use parameterized values
- [ ] Dynamic identifiers whitelisted
- [ ] Input validated with schemas
- [ ] No string concatenation in queries
- [ ] LIKE queries escaped properly
- [ ] Code audited for vulnerable patterns

---

## References

- [OWASP SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [Prisma Security](https://www.prisma.io/docs/concepts/components/prisma-client/raw-database-access#sql-injection)

