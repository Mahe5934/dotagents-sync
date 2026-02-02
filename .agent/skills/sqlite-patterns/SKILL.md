---
name: sqlite-patterns
description: SQLite patterns for embedded and serverless applications. Covers WAL mode, performance tuning, and best practices. Use for local-first and edge applications.
license: Apache-2.0
compatibility: SQLite 3.35+, better-sqlite3, Bun SQLite
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: sqlite
  category: database
  runtime: multi
  platform: multi
  tags: [sqlite, database, embedded, wal, local-first]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# SQLite Patterns

## When to use this skill

Use this skill when building applications with SQLite for embedded, local-first, or edge deployments.

**Trigger Keywords:**
SQLite, WAL mode, embedded database, local-first, better-sqlite3, Bun SQLite

## Prerequisites

```bash
# Node.js
npm install better-sqlite3

# Bun (built-in)
# No install needed
```

## Instructions

### Step 1: Enable WAL Mode

```typescript
// Node.js with better-sqlite3
import Database from 'better-sqlite3';

const db = new Database('app.db');

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('foreign_keys = ON');

// Bun
import { Database } from 'bun:sqlite';

const db = new Database('app.db');
db.run('PRAGMA journal_mode = WAL');
db.run('PRAGMA synchronous = NORMAL');
db.run('PRAGMA foreign_keys = ON');
```

### Step 2: Schema Setup

```typescript
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
  
  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  
  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  
  CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id);
`);
```

### Step 3: Prepared Statements

```typescript
// Prepare statements once, reuse many times
const insertUser = db.prepare(`
  INSERT INTO users (id, email, name) VALUES (?, ?, ?)
`);

const getUserById = db.prepare(`
  SELECT * FROM users WHERE id = ?
`);

const getUserByEmail = db.prepare(`
  SELECT * FROM users WHERE email = ?
`);

// Usage
insertUser.run(crypto.randomUUID(), 'user@example.com', 'User');
const user = getUserById.get(userId);
```

### Step 4: Transactions

```typescript
// better-sqlite3 transaction
const insertMany = db.transaction((users) => {
  for (const user of users) {
    insertUser.run(user.id, user.email, user.name);
  }
});

insertMany([
  { id: '1', email: 'a@example.com', name: 'User A' },
  { id: '2', email: 'b@example.com', name: 'User B' }
]);

// Bun transaction
db.transaction(() => {
  db.run('INSERT INTO users (id, email, name) VALUES (?, ?, ?)', [id, email, name]);
  db.run('INSERT INTO audit (user_id, action) VALUES (?, ?)', [id, 'created']);
})();
```

### Step 5: JSON Support

```typescript
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )
`);

// Store JSON
const setSetting = db.prepare(`
  INSERT OR REPLACE INTO settings (key, value) VALUES (?, json(?))
`);

// Query JSON
const getSettingField = db.prepare(`
  SELECT json_extract(value, ?) as field FROM settings WHERE key = ?
`);

setSetting.run('config', JSON.stringify({ theme: 'dark', lang: 'en' }));
const theme = getSettingField.get('$.theme', 'config');
```

## Examples

### Example 1: Repository Pattern

```typescript
class UserRepository {
  private db: Database;
  private stmts: {
    findById: Statement;
    findByEmail: Statement;
    create: Statement;
    update: Statement;
    delete: Statement;
  };

  constructor(db: Database) {
    this.db = db;
    this.stmts = {
      findById: db.prepare('SELECT * FROM users WHERE id = ?'),
      findByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
      create: db.prepare('INSERT INTO users (id, email, name) VALUES (?, ?, ?)'),
      update: db.prepare('UPDATE users SET name = ? WHERE id = ?'),
      delete: db.prepare('DELETE FROM users WHERE id = ?')
    };
  }

  findById(id: string) {
    return this.stmts.findById.get(id);
  }

  create(email: string, name: string) {
    const id = crypto.randomUUID();
    this.stmts.create.run(id, email, name);
    return { id, email, name };
  }
}
```

### Example 2: Full-Text Search

```typescript
// Create FTS5 virtual table
db.exec(`
  CREATE VIRTUAL TABLE IF NOT EXISTS posts_fts USING fts5(
    title, content, content=posts, content_rowid=id
  );
  
  -- Trigger to keep FTS in sync
  CREATE TRIGGER IF NOT EXISTS posts_ai AFTER INSERT ON posts BEGIN
    INSERT INTO posts_fts(rowid, title, content) 
    VALUES (new.id, new.title, new.content);
  END;
`);

// Search
const searchPosts = db.prepare(`
  SELECT posts.* FROM posts_fts
  JOIN posts ON posts_fts.rowid = posts.id
  WHERE posts_fts MATCH ?
  ORDER BY rank
`);

const results = searchPosts.all('database optimization');
```

---

## Edge Cases

### Case 1: Handling Concurrent Writes

```typescript
// WAL mode allows concurrent reads during writes
db.pragma('journal_mode = WAL');

// Use IMMEDIATE for write transactions to avoid BUSY errors
const writeTransaction = db.transaction((data) => {
  // ... write operations
});

try {
  writeTransaction.immediate(data);
} catch (error) {
  if (error.code === 'SQLITE_BUSY') {
    // Retry after delay
    await new Promise(r => setTimeout(r, 100));
    writeTransaction.immediate(data);
  }
}
```

### Case 2: Large Batch Inserts

```typescript
// Batch in chunks to avoid memory issues
function batchInsert(items: any[], chunkSize = 1000) {
  const insertMany = db.transaction((chunk) => {
    for (const item of chunk) {
      insertStmt.run(item.id, item.email, item.name);
    }
  });

  for (let i = 0; i < items.length; i += chunkSize) {
    insertMany(items.slice(i, i + chunkSize));
  }
}
```

### Case 3: Database Backup

```typescript
import { copyFileSync } from 'fs';

function backupDatabase(dbPath: string) {
  // Checkpoint WAL first
  db.pragma('wal_checkpoint(TRUNCATE)');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  copyFileSync(dbPath, `${dbPath}.backup-${timestamp}`);
}
```

---

## Troubleshooting

### Issue 1: Database Locked Error

**Symptom**: SQLITE_BUSY or "database is locked" error

**Solution**: Enable WAL mode and increase busy timeout:

```typescript
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000'); // 5 second timeout
```

### Issue 2: Slow Queries

**Symptom**: Queries taking longer than expected

**Solution**: Analyze query plan and add indexes:

```typescript
// Analyze query
const plan = db.prepare('EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = ?').all('test@example.com');
console.log(plan);

// Add index
db.exec('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
```

### Issue 3: WAL File Growing Large

**Symptom**: WAL file is much larger than main database

**Solution**: Checkpoint regularly or on close:

```typescript
// Manual checkpoint
db.pragma('wal_checkpoint(TRUNCATE)');

// Auto-checkpoint after N pages
db.pragma('wal_autocheckpoint = 1000');

// Close properly to checkpoint
process.on('SIGTERM', () => {
  db.pragma('wal_checkpoint(TRUNCATE)');
  db.close();
});
```

---

## Best Practices

1. **Enable WAL mode** - Better concurrent read/write
2. **Use prepared statements** - Faster and safer
3. **Batch writes in transactions** - Much faster
4. **Index foreign keys** - Required for JOIN performance
5. **Use JSON functions** - For flexible data
6. **Checkpoint WAL** - Prevent unbounded growth
7. **Set busy timeout** - Handle concurrent access

---

## Success Criteria

- [ ] WAL mode enabled for concurrency
- [ ] Prepared statements for all queries
- [ ] Transactions for batch operations
- [ ] Indexes on frequently queried columns
- [ ] Proper database close on shutdown
- [ ] Backup strategy implemented

---

## References

- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- [SQLite WAL Mode](https://www.sqlite.org/wal.html)

