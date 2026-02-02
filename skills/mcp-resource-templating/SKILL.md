---
name: mcp-resource-templating
description: Create MCP resources with URI templates, dynamic content, and proper MIME types. Use when exposing files, database content, or API data as MCP resources for AI agents.
license: Apache-2.0
compatibility: Designed for MCP SDK 1.0+. Works with Claude Desktop and Claude Code.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: mcp
  category: infrastructure
  runtime: nodejs
  platform: multi
  tags: [mcp, resources, uri-templates, content, ai-agent]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# MCP Resource Templating

## When to use this skill

Use this skill when exposing content (files, data, configs) as MCP resources that AI agents can read and subscribe to.

**Primary Use Cases:**
- Exposing configuration files as resources
- Making database content accessible
- Providing API documentation as resources
- Creating dynamic content resources
- Implementing resource subscriptions

**Trigger Keywords:**
MCP resource, resource URI, resource template, ReadResource, ListResources, MIME type, resource subscription, dynamic resource

## Prerequisites

### Required Packages
```bash
npm install @modelcontextprotocol/sdk
```

## Instructions

### Step 1: Define Static Resources

```typescript
// staticResources.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  { name: 'resource-server', version: '1.0.0' },
  { capabilities: { resources: {} } }
);

// Define resource metadata
const RESOURCES = [
  {
    uri: 'config://app/settings',
    name: 'Application Settings',
    description: 'Current application configuration',
    mimeType: 'application/json',
  },
  {
    uri: 'docs://api/openapi',
    name: 'API Documentation',
    description: 'OpenAPI specification',
    mimeType: 'application/yaml',
  },
  {
    uri: 'file://readme',
    name: 'README',
    description: 'Project documentation',
    mimeType: 'text/markdown',
  },
];

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: RESOURCES,
}));

// Content handlers
const CONTENT_HANDLERS: Record<string, () => Promise<string>> = {
  'config://app/settings': async () =>
    JSON.stringify({ theme: 'dark', language: 'en' }, null, 2),
  'docs://api/openapi': async () => `
openapi: 3.0.0
info:
  title: My API
  version: 1.0.0
paths:
  /users:
    get:
      summary: List users
`,
  'file://readme': async () => `# My Project\n\nWelcome to the project!`,
};

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  const handler = CONTENT_HANDLERS[uri];

  if (!handler) {
    throw new Error(`Resource not found: ${uri}`);
  }

  const resource = RESOURCES.find((r) => r.uri === uri);
  const content = await handler();

  return {
    contents: [
      {
        uri,
        mimeType: resource?.mimeType || 'text/plain',
        text: content,
      },
    ],
  };
});
```

### Step 2: Implement URI Templates

```typescript
// uriTemplates.ts
import {
  ListResourceTemplatesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Resource templates allow dynamic URIs
server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => ({
  resourceTemplates: [
    {
      uriTemplate: 'db://tables/{table}/schema',
      name: 'Table Schema',
      description: 'Get schema for a database table',
      mimeType: 'application/json',
    },
    {
      uriTemplate: 'file://project/{path}',
      name: 'Project File',
      description: 'Read a file from the project',
      mimeType: 'text/plain',
    },
    {
      uriTemplate: 'api://users/{userId}/profile',
      name: 'User Profile',
      description: 'Get user profile data',
      mimeType: 'application/json',
    },
  ],
}));

// Handle templated URIs
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  // Parse table schema requests
  const tableMatch = uri.match(/^db:\/\/tables\/(.+)\/schema$/);
  if (tableMatch) {
    const tableName = tableMatch[1];
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({
            table: tableName,
            columns: [
              { name: 'id', type: 'uuid' },
              { name: 'created_at', type: 'timestamp' },
            ],
          }),
        },
      ],
    };
  }

  // Parse file requests
  const fileMatch = uri.match(/^file:\/\/project\/(.+)$/);
  if (fileMatch) {
    const filePath = fileMatch[1];
    const fs = await import('fs/promises');
    const content = await fs.readFile(filePath, 'utf-8');
    return {
      contents: [{ uri, mimeType: 'text/plain', text: content }],
    };
  }

  // Parse user profile requests
  const userMatch = uri.match(/^api:\/\/users\/(.+)\/profile$/);
  if (userMatch) {
    const userId = userMatch[1];
    // Fetch from API or database
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({ id: userId, name: 'User', email: 'user@example.com' }),
        },
      ],
    };
  }

  throw new Error(`Unknown resource: ${uri}`);
});
```

### Step 3: Binary Resources

```typescript
// binaryResources.ts
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  // Handle image resources
  if (uri.startsWith('image://')) {
    const imagePath = uri.replace('image://', '');
    const fs = await import('fs/promises');
    const content = await fs.readFile(imagePath);

    // Determine MIME type
    const ext = imagePath.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      svg: 'image/svg+xml',
    };

    return {
      contents: [
        {
          uri,
          mimeType: mimeTypes[ext || ''] || 'application/octet-stream',
          blob: content.toString('base64'),
        },
      ],
    };
  }

  throw new Error(`Unknown resource: ${uri}`);
});
```

### Step 4: Resource Subscriptions

```typescript
// resourceSubscriptions.ts
import {
  SubscribeRequestSchema,
  UnsubscribeRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const subscriptions = new Map<string, Set<string>>();

server.setRequestHandler(SubscribeRequestSchema, async (request) => {
  const { uri } = request.params;
  
  if (!subscriptions.has(uri)) {
    subscriptions.set(uri, new Set());
  }
  
  // In practice, you'd track the client connection
  subscriptions.get(uri)!.add('current-client');
  
  return {};
});

server.setRequestHandler(UnsubscribeRequestSchema, async (request) => {
  const { uri } = request.params;
  subscriptions.get(uri)?.delete('current-client');
  return {};
});

// Notify subscribers when resource changes
async function notifyResourceChanged(uri: string): Promise<void> {
  if (subscriptions.has(uri)) {
    await server.notification({
      method: 'notifications/resources/updated',
      params: { uri },
    });
  }
}
```

## Examples

### Example 1: Database Schema Browser

```typescript
const tables = ['users', 'orders', 'products'];

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: tables.map((table) => ({
    uri: `db://schema/${table}`,
    name: `${table} Schema`,
    description: `Database schema for ${table} table`,
    mimeType: 'application/json',
  })),
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  const table = uri.replace('db://schema/', '');

  const schemas: Record<string, object> = {
    users: {
      columns: ['id', 'email', 'name', 'created_at'],
      primaryKey: 'id',
      indexes: ['email'],
    },
    orders: {
      columns: ['id', 'user_id', 'total', 'status', 'created_at'],
      primaryKey: 'id',
      foreignKeys: [{ column: 'user_id', references: 'users.id' }],
    },
    products: {
      columns: ['id', 'name', 'price', 'stock'],
      primaryKey: 'id',
    },
  };

  return {
    contents: [
      {
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(schemas[table], null, 2),
      },
    ],
  };
});
```

### Example 2: Live Configuration

```typescript
let currentConfig = { feature_flags: { dark_mode: true } };

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  if (request.params.uri === 'config://live') {
    return {
      contents: [
        {
          uri: 'config://live',
          mimeType: 'application/json',
          text: JSON.stringify(currentConfig, null, 2),
        },
      ],
    };
  }
  throw new Error('Unknown resource');
});

// When config changes
function updateConfig(newConfig: typeof currentConfig): void {
  currentConfig = newConfig;
  notifyResourceChanged('config://live');
}
```

## Edge Cases

### Case 1: Large Resources

```typescript
// For large files, consider pagination
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  
  // Parse range from URI if needed
  const rangeMatch = uri.match(/\?offset=(\d+)&limit=(\d+)$/);
  if (rangeMatch) {
    const offset = parseInt(rangeMatch[1]);
    const limit = parseInt(rangeMatch[2]);
    // Return paginated content
  }
});
```

### Case 2: Missing Resources

```typescript
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  try {
    const content = await loadContent(uri);
    return { contents: [{ uri, text: content }] };
  } catch (error) {
    // Return empty or error
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({ error: 'Resource not found' }),
        },
      ],
    };
  }
});
```

## Troubleshooting

### Issue 1: MIME Type Not Recognized

**Solution**: Explicitly set mimeType in response.
```typescript
return {
  contents: [{ uri, mimeType: 'application/json', text: content }],
};
```

### Issue 2: Binary Content Corrupted

**Solution**: Use base64 with blob field.
```typescript
{
  uri,
  mimeType: 'image/png',
  blob: buffer.toString('base64'), // NOT text
}
```

## Best Practices

### 1. Use Semantic URIs
```typescript
// Good
'db://users/schema'
'file://project/src/index.ts'
'api://v1/config'

// Bad
'resource1'
'data/123'
```

### 2. Cache Expensive Resources
```typescript
const cache = new Map<string, { content: string; expires: number }>();

async function getResource(uri: string): Promise<string> {
  const cached = cache.get(uri);
  if (cached && cached.expires > Date.now()) {
    return cached.content;
  }
  
  const content = await loadContent(uri);
  cache.set(uri, { content, expires: Date.now() + 60000 });
  return content;
}
```

### 3. Document Resource Templates
```typescript
{
  uriTemplate: 'db://tables/{table}/rows?limit={limit}',
  name: 'Table Rows',
  description: `Fetch rows from a database table.
  
Parameters:
- table: Table name (required)
- limit: Max rows to return (default: 100)`,
}
```

## Success Criteria

- [ ] Resources listed with clear names and descriptions
- [ ] URI templates parse parameters correctly
- [ ] MIME types match content format
- [ ] Binary content encoded as base64
- [ ] Subscriptions notify on changes
- [ ] Missing resources handled gracefully

## References

- [MCP Resources Specification](https://spec.modelcontextprotocol.io/specification/server/resources/)
- [URI Templates RFC 6570](https://tools.ietf.org/html/rfc6570)
