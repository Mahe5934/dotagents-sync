---
name: mcp-tool-definition-schema
description: Define Model Context Protocol tools with proper JSON Schema, input validation, and description best practices. Use when creating MCP tool definitions that are discoverable and usable by AI agents.
license: Apache-2.0
compatibility: Designed for MCP SDK 1.0+. Works with Claude Desktop, Claude Code, and other MCP clients.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: mcp
  category: infrastructure
  runtime: nodejs
  platform: multi
  tags: [mcp, tools, json-schema, validation, ai-agent, definition]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# MCP Tool Definition Schema

## When to use this skill

Use this skill when defining MCP tools that need clear schemas, proper validation, and excellent discoverability for AI agents.

**Primary Use Cases:**
- Defining input schemas for MCP tools
- Writing effective tool descriptions
- Validating tool inputs at runtime
- Creating self-documenting tool APIs

**Trigger Keywords:**
MCP tool, tool schema, JSON Schema, input validation, tool definition, MCP inputSchema, tool description, Zod schema

## Prerequisites

### Required Packages
```bash
npm install @modelcontextprotocol/sdk zod zod-to-json-schema
```

## Instructions

### Step 1: Understanding Tool Structure

```typescript
// toolStructure.ts
import { Tool } from '@modelcontextprotocol/sdk/types.js';

// MCP Tool has three key parts:
interface MCPTool {
  // 1. Name: lowercase, underscores, descriptive
  name: string;
  
  // 2. Description: Clear, includes use cases and examples
  description: string;
  
  // 3. Input Schema: JSON Schema for parameters
  inputSchema: {
    type: 'object';
    properties: Record<string, PropertySchema>;
    required?: string[];
  };
}

interface PropertySchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description: string;
  enum?: string[];
  default?: unknown;
  items?: PropertySchema; // For arrays
  properties?: Record<string, PropertySchema>; // For objects
}
```

### Step 2: Write Effective Tool Definitions

```typescript
// goodToolDefinitions.ts
const WELL_DEFINED_TOOLS: Tool[] = [
  {
    name: 'search_files',
    description: `Search for files in the project directory by name or pattern.

Use cases:
- Find all TypeScript files: pattern="*.ts"
- Find files containing "test": pattern="*test*"
- Find specific file: pattern="config.json"

Returns a list of matching file paths.`,
    inputSchema: {
      type: 'object',
      properties: {
        pattern: {
          type: 'string',
          description: 'Glob pattern to match files (e.g., "*.ts", "src/**/*.js")',
        },
        directory: {
          type: 'string',
          description: 'Directory to search in. Defaults to current working directory.',
          default: '.',
        },
        maxResults: {
          type: 'number',
          description: 'Maximum number of results to return',
          default: 100,
        },
      },
      required: ['pattern'],
    },
  },
  {
    name: 'execute_sql',
    description: `Execute a SQL query against the database.

IMPORTANT: Only SELECT queries are allowed for safety.

Examples:
- List all users: "SELECT * FROM users LIMIT 10"
- Count records: "SELECT COUNT(*) FROM orders"
- Join tables: "SELECT u.name, COUNT(o.id) FROM users u LEFT JOIN orders o ON u.id = o.user_id GROUP BY u.id"

Returns query results as JSON array.`,
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'SQL SELECT query to execute',
        },
        database: {
          type: 'string',
          description: 'Target database name',
          enum: ['production', 'staging', 'development'],
          default: 'development',
        },
        timeout: {
          type: 'number',
          description: 'Query timeout in milliseconds',
          default: 5000,
        },
      },
      required: ['query'],
    },
  },
];
```

### Step 3: Use Zod for Type-Safe Schemas

```typescript
// zodSchemas.ts
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

// Define schemas with Zod
const CreateFileSchema = z.object({
  path: z.string().describe('File path relative to project root'),
  content: z.string().describe('File content to write'),
  overwrite: z
    .boolean()
    .default(false)
    .describe('If true, overwrites existing file'),
});

const HttpRequestSchema = z.object({
  url: z.string().url().describe('Full URL to request'),
  method: z
    .enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH'])
    .default('GET')
    .describe('HTTP method'),
  headers: z
    .record(z.string())
    .optional()
    .describe('Request headers as key-value pairs'),
  body: z.string().optional().describe('Request body (for POST/PUT/PATCH)'),
  timeout: z
    .number()
    .min(1000)
    .max(60000)
    .default(10000)
    .describe('Timeout in milliseconds'),
});

// Convert Zod to MCP Tool definitions
function zodToMCPTool(
  name: string,
  description: string,
  schema: z.ZodObject<any>
): Tool {
  const jsonSchema = zodToJsonSchema(schema, { target: 'jsonSchema7' });
  
  return {
    name,
    description,
    inputSchema: jsonSchema as Tool['inputSchema'],
  };
}

// Create tools
const TOOLS: Tool[] = [
  zodToMCPTool(
    'create_file',
    `Create a new file with the specified content.
    
Returns success message or error if file exists and overwrite is false.`,
    CreateFileSchema
  ),
  zodToMCPTool(
    'http_request',
    `Make an HTTP request to an external URL.
    
Use for:
- Fetching API data
- Sending webhooks
- Testing endpoints

Returns response body and headers.`,
    HttpRequestSchema
  ),
];

// Runtime validation
function validateInput<T extends z.ZodSchema>(
  schema: T,
  input: unknown
): z.infer<T> {
  return schema.parse(input);
}

// Usage in handler
const args = validateInput(CreateFileSchema, request.params.arguments);
// args is now typed as { path: string; content: string; overwrite: boolean }
```

### Step 4: Complex Schema Patterns

```typescript
// complexSchemas.ts
const DatabaseQuerySchema = z.object({
  // Union types
  operation: z.union([
    z.object({
      type: z.literal('select'),
      table: z.string(),
      columns: z.array(z.string()).optional(),
      where: z.record(z.unknown()).optional(),
      limit: z.number().optional(),
    }),
    z.object({
      type: z.literal('insert'),
      table: z.string(),
      data: z.record(z.unknown()),
    }),
  ]),
});

const FileOperationSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('read'),
    path: z.string(),
    encoding: z.enum(['utf-8', 'base64']).default('utf-8'),
  }),
  z.object({
    action: z.literal('write'),
    path: z.string(),
    content: z.string(),
    append: z.boolean().default(false),
  }),
  z.object({
    action: z.literal('delete'),
    path: z.string(),
    recursive: z.boolean().default(false),
  }),
]);

// Array of objects
const BatchOperationSchema = z.object({
  operations: z.array(
    z.object({
      id: z.string(),
      type: z.string(),
      params: z.record(z.unknown()),
    })
  ),
  stopOnError: z.boolean().default(true),
});
```

## Examples

### Example 1: API Integration Tool

```typescript
const ApiToolSchema = z.object({
  endpoint: z.string().describe('API endpoint path without base URL'),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE']).default('GET'),
  params: z.record(z.string()).optional().describe('Query parameters'),
  body: z.record(z.unknown()).optional().describe('Request body as JSON'),
});

const apiTool = zodToMCPTool(
  'call_api',
  `Call the internal API.

Base URL is configured via environment.

Examples:
- Get user: endpoint="/users/123", method="GET"
- Create order: endpoint="/orders", method="POST", body={"items": [...]}`,
  ApiToolSchema
);
```

### Example 2: Code Analysis Tool

```typescript
const CodeAnalysisSchema = z.object({
  files: z.array(z.string()).describe('File paths to analyze'),
  checks: z
    .array(z.enum(['syntax', 'security', 'performance', 'style']))
    .default(['syntax'])
    .describe('Types of checks to perform'),
  severity: z
    .enum(['error', 'warning', 'info'])
    .default('warning')
    .describe('Minimum severity to report'),
});

const analysisTool = zodToMCPTool(
  'analyze_code',
  `Analyze source code for issues.

Performs static analysis on the specified files.
Returns list of issues with file, line, message, and severity.`,
  CodeAnalysisSchema
);
```

## Edge Cases

### Case 1: Optional vs Required Fields

```typescript
// CORRECT: Use .optional() for optional fields
z.object({
  required_field: z.string(),
  optional_field: z.string().optional(),
});

// The MCP schema will have required: ['required_field']
```

### Case 2: Enum with Default

```typescript
// CORRECT: Default must be one of enum values
z.enum(['low', 'medium', 'high']).default('medium');
```

## Troubleshooting

### Issue 1: Schema Not Matching

**Solution**: Log the generated JSON Schema.
```typescript
const jsonSchema = zodToJsonSchema(MySchema);
console.log(JSON.stringify(jsonSchema, null, 2));
```

### Issue 2: Validation Errors

**Solution**: Use safeParse for better error messages.
```typescript
const result = MySchema.safeParse(input);
if (!result.success) {
  return {
    content: [{ type: 'text', text: result.error.format() }],
    isError: true,
  };
}
```

## Best Practices

### 1. Always Add Descriptions
```typescript
// Every property should have a description
z.string().describe('User email address for notifications');
```

### 2. Use Sensible Defaults
```typescript
// Provide defaults for optional params
z.number().default(10).describe('Results per page');
```

### 3. Validate Ranges
```typescript
z.number().min(1).max(100).describe('Must be between 1 and 100');
```

## Success Criteria

- [ ] All tools have descriptive names (lowercase, underscores)
- [ ] Descriptions include use cases and examples
- [ ] Required vs optional fields are correctly specified
- [ ] Enums list all valid values
- [ ] Defaults are provided where appropriate
- [ ] Input validation catches malformed inputs

## References

- [MCP Tool Specification](https://spec.modelcontextprotocol.io/specification/server/tools/)
- [JSON Schema](https://json-schema.org/)
- [Zod Documentation](https://zod.dev/)
