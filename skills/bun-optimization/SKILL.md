---
name: bun-optimization
description: Optimize Bun applications for maximum performance. Covers native APIs, bundling, macros, and Bun-specific patterns. Use when building applications with Bun runtime.
license: Apache-2.0
compatibility: Bun 1.0+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: bun
  category: backend
  runtime: bun
  platform: multi
  tags: [bun, optimization, performance, bundler, typescript]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# Bun Optimization

## When to use this skill

Use this skill when building applications with Bun runtime and want to leverage Bun-specific features for maximum performance.

**Primary Use Cases:**
- Building high-performance servers with Bun
- Optimizing Bun bundler output
- Using Bun's native APIs
- Replacing Node.js dependencies with Bun alternatives

**Trigger Keywords:**
Bun, Bun.serve, bun bundler, Bun optimization, Bun performance, Bun native, Bun macros

## Prerequisites

### Required
- Bun 1.0+
```bash
curl -fsSL https://bun.sh/install | bash
```

## Instructions

### Step 1: Bun.serve() for HTTP

```typescript
// server.ts
Bun.serve({
  port: 3000,
  fetch(req) {
    const url = new URL(req.url);
    
    if (url.pathname === '/') {
      return new Response('Hello Bun!');
    }
    
    if (url.pathname === '/json') {
      return Response.json({ message: 'Hello' });
    }
    
    return new Response('Not Found', { status: 404 });
  }
});

console.log('Server running on http://localhost:3000');
```

### Step 2: Native File I/O

```typescript
// Bun's native file API (faster than Node fs)
const file = Bun.file('data.json');

// Read as text
const text = await file.text();

// Read as JSON
const json = await file.json();

// Read as ArrayBuffer
const buffer = await file.arrayBuffer();

// Write file (automatically handles directories)
await Bun.write('output.txt', 'Hello World');

// Write JSON
await Bun.write('data.json', JSON.stringify({ key: 'value' }));
```

### Step 3: SQLite (Built-in)

```typescript
import { Database } from 'bun:sqlite';

const db = new Database('app.db');

// Create table
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    name TEXT
  )
`);

// Prepared statements (faster for repeated queries)
const insertUser = db.prepare(`
  INSERT INTO users (email, name) VALUES (?, ?)
`);

const getUser = db.prepare(`
  SELECT * FROM users WHERE id = ?
`);

// Use
insertUser.run('user@example.com', 'John');
const user = getUser.get(1);
```

### Step 4: Fast Password Hashing

```typescript
// Native password hashing (Argon2)
const hash = await Bun.password.hash('mypassword');
const isValid = await Bun.password.verify('mypassword', hash);

// With options
const hash2 = await Bun.password.hash('mypassword', {
  algorithm: 'argon2id',
  memoryCost: 65536,
  timeCost: 3
});
```

### Step 5: Bundler Optimization

```typescript
// build.ts
await Bun.build({
  entrypoints: ['./src/index.ts'],
  outdir: './dist',
  target: 'bun', // or 'node', 'browser'
  minify: true,
  splitting: true,
  sourcemap: 'external',
  external: ['./node_modules/*']
});
```

### Step 6: Environment Variables

```typescript
// .env files are auto-loaded
const apiKey = Bun.env.API_KEY;
const port = Bun.env.PORT ?? '3000';

// Type-safe env
declare module 'bun' {
  interface Env {
    API_KEY: string;
    DATABASE_URL: string;
    PORT?: string;
  }
}
```

## Examples

### Example 1: High-Performance API

```typescript
import { Database } from 'bun:sqlite';

const db = new Database(':memory:');
db.run('CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT, price REAL)');

const insertItem = db.prepare('INSERT INTO items (name, price) VALUES (?, ?)');
const getItems = db.prepare('SELECT * FROM items LIMIT ? OFFSET ?');
const getItem = db.prepare('SELECT * FROM items WHERE id = ?');

Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    
    if (req.method === 'GET' && url.pathname === '/items') {
      const limit = parseInt(url.searchParams.get('limit') || '10');
      const offset = parseInt(url.searchParams.get('offset') || '0');
      const items = getItems.all(limit, offset);
      return Response.json({ items });
    }
    
    if (req.method === 'POST' && url.pathname === '/items') {
      const body = await req.json();
      insertItem.run(body.name, body.price);
      return Response.json({ success: true }, { status: 201 });
    }
    
    return new Response('Not Found', { status: 404 });
  }
});
```

### Example 2: File Upload Handler

```typescript
Bun.serve({
  port: 3000,
  async fetch(req) {
    if (req.method === 'POST' && req.url.includes('/upload')) {
      const formData = await req.formData();
      const file = formData.get('file') as File;
      
      if (file) {
        await Bun.write(`./uploads/${file.name}`, file);
        return Response.json({ 
          filename: file.name,
          size: file.size 
        });
      }
    }
    return new Response('Bad Request', { status: 400 });
  }
});
```

## Edge Cases

### Case 1: Streaming Large Responses

```typescript
Bun.serve({
  fetch(req) {
    const stream = new ReadableStream({
      async start(controller) {
        for (let i = 0; i < 100; i++) {
          controller.enqueue(`Line ${i}\n`);
          await Bun.sleep(100);
        }
        controller.close();
      }
    });
    
    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain' }
    });
  }
});
```

### Case 2: Worker Threads

```typescript
// main.ts
const worker = new Worker('./worker.ts');
worker.postMessage({ task: 'compute', data: [1, 2, 3] });
worker.onmessage = (event) => console.log('Result:', event.data);

// worker.ts
self.onmessage = (event) => {
  const result = heavyComputation(event.data);
  self.postMessage(result);
};
```

## Troubleshooting

### Issue 1: Module Not Found

**Solution**: Ensure package.json has correct type.
```json
{ "type": "module" }
```

### Issue 2: Slower Than Expected

**Solution**: Use Bun-native APIs instead of Node.js compatibility layer.

## Best Practices

1. **Use Bun.serve()** - Native HTTP is fastest
2. **Use bun:sqlite** - Built-in SQLite is fast
3. **Prefer Bun.file()** - Native file API over fs
4. **Use Bun.password** - Native crypto is faster
5. **Bundle for production** - Smaller, faster startup

## Success Criteria

- [ ] Using Bun.serve() for HTTP
- [ ] Native file operations with Bun.file()
- [ ] SQLite for embedded database needs
- [ ] Bundle optimized for target
- [ ] Bun-native APIs over Node compat

## References

- [Bun Documentation](https://bun.sh/docs)
- [Bun API Reference](https://bun.sh/docs/api/http)
