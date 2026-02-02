---
name: mcp-server-setup-typescript
description: Set up Model Context Protocol (MCP) servers in TypeScript. Covers server initialization, transport configuration, tool registration, and lifecycle management. Use when building MCP-compatible tool servers for AI agents.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+ or Bun 1.0+. MCP SDK 1.0+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: mcp
  category: infrastructure
  runtime: nodejs
  platform: multi
  tags: [mcp, server, typescript, tools, ai-agent, protocol]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# MCP Server Setup in TypeScript

## When to use this skill

Use this skill when building Model Context Protocol (MCP) servers that expose tools, resources, and prompts to AI agents like Claude.

**Primary Use Cases:**
- Creating custom tool servers for Claude Desktop or Claude Code
- Exposing internal APIs as MCP tools
- Building resource providers for document access
- Implementing prompt templates as MCP prompts
- Integrating existing services with MCP clients

**Trigger Keywords:**
MCP server, Model Context Protocol, tool server, MCP TypeScript, Claude tools, MCP setup, stdio transport, SSE transport, MCP initialization

**Applicable Situations:**
- **Custom Tools**: Need Claude to use custom functions
- **Resource Access**: Provide Claude access to files, databases, or APIs
- **Prompt Templates**: Standardize prompts across your organization
- **Service Integration**: Connect existing services to AI agents

**Related Skills:**
- `mcp-tool-definition-schema` - Defining MCP tools
- `mcp-resource-templating` - Creating MCP resources
- `mcp-client-integration` - Connecting clients to MCP servers

## Prerequisites

### Required Packages
```bash
npm install @modelcontextprotocol/sdk zod
```

### Environment Requirements
- Node.js 18+ or Bun 1.0+
- TypeScript 5.0+

## Instructions

### Step 1: Create Basic MCP Server

```typescript
// server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  {
    name: 'my-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'greet',
        description: 'Generate a greeting for a given name',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Name to greet',
            },
          },
          required: ['name'],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'greet') {
    const greeting = `Hello, ${args?.name}! Welcome to MCP.`;
    return {
      content: [{ type: 'text', text: greeting }],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// Start server with stdio transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Server running on stdio');
}

main().catch(console.error);
```

### Step 2: Add Multiple Tools with Type Safety

```typescript
// typeSafeServer.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

// Define tool input schemas with Zod
const CalculatorInputSchema = z.object({
  operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
  a: z.number(),
  b: z.number(),
});

const FileReadInputSchema = z.object({
  path: z.string(),
  encoding: z.enum(['utf-8', 'base64']).default('utf-8'),
});

// Tool definitions
const TOOLS: Tool[] = [
  {
    name: 'calculator',
    description: 'Perform basic arithmetic operations',
    inputSchema: {
      type: 'object',
      properties: {
        operation: {
          type: 'string',
          enum: ['add', 'subtract', 'multiply', 'divide'],
          description: 'The arithmetic operation to perform',
        },
        a: { type: 'number', description: 'First operand' },
        b: { type: 'number', description: 'Second operand' },
      },
      required: ['operation', 'a', 'b'],
    },
  },
  {
    name: 'read_file',
    description: 'Read contents of a file',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to the file' },
        encoding: {
          type: 'string',
          enum: ['utf-8', 'base64'],
          default: 'utf-8',
        },
      },
      required: ['path'],
    },
  },
];

// Tool implementations
async function handleCalculator(
  args: z.infer<typeof CalculatorInputSchema>
): Promise<string> {
  const { operation, a, b } = args;
  let result: number;

  switch (operation) {
    case 'add':
      result = a + b;
      break;
    case 'subtract':
      result = a - b;
      break;
    case 'multiply':
      result = a * b;
      break;
    case 'divide':
      if (b === 0) throw new Error('Division by zero');
      result = a / b;
      break;
  }

  return `${a} ${operation} ${b} = ${result}`;
}

async function handleFileRead(
  args: z.infer<typeof FileReadInputSchema>
): Promise<string> {
  const fs = await import('fs/promises');
  const content = await fs.readFile(args.path, args.encoding as BufferEncoding);
  return content.toString();
}

// Server setup
const server = new Server(
  { name: 'multi-tool-server', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: string;

    switch (name) {
      case 'calculator':
        const calcArgs = CalculatorInputSchema.parse(args);
        result = await handleCalculator(calcArgs);
        break;
      case 'read_file':
        const fileArgs = FileReadInputSchema.parse(args);
        result = await handleFileRead(fileArgs);
        break;
      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return { content: [{ type: 'text', text: result }] };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
```

### Step 3: Add Resources Support

```typescript
// resourceServer.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  { name: 'resource-server', version: '1.0.0' },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'file:///config/settings.json',
        name: 'Application Settings',
        description: 'Current application configuration',
        mimeType: 'application/json',
      },
      {
        uri: 'db://users/schema',
        name: 'Users Schema',
        description: 'Database schema for users table',
        mimeType: 'application/json',
      },
    ],
  };
});

// Read resource content
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  if (uri === 'file:///config/settings.json') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              theme: 'dark',
              language: 'en',
              notifications: true,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (uri === 'db://users/schema') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              table: 'users',
              columns: [
                { name: 'id', type: 'uuid', primary: true },
                { name: 'email', type: 'varchar(255)', unique: true },
                { name: 'created_at', type: 'timestamp' },
              ],
            },
            null,
            2
          ),
        },
      ],
    };
  }

  throw new Error(`Resource not found: ${uri}`);
});

// Tools remain available alongside resources
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'update_settings',
      description: 'Update application settings',
      inputSchema: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          value: { type: 'string' },
        },
        required: ['key', 'value'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'update_settings') {
    return {
      content: [
        {
          type: 'text',
          text: `Updated setting: ${args?.key} = ${args?.value}`,
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
```

### Step 4: Add Prompts Support

```typescript
// promptServer.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  { name: 'prompt-server', version: '1.0.0' },
  {
    capabilities: {
      prompts: {},
    },
  }
);

// List available prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: 'code_review',
        description: 'Generate a code review for the given code',
        arguments: [
          {
            name: 'code',
            description: 'The code to review',
            required: true,
          },
          {
            name: 'language',
            description: 'Programming language',
            required: false,
          },
        ],
      },
      {
        name: 'explain_error',
        description: 'Explain an error message and suggest fixes',
        arguments: [
          {
            name: 'error',
            description: 'The error message',
            required: true,
          },
        ],
      },
    ],
  };
});

// Get prompt content
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'code_review') {
    const language = args?.language || 'unknown';
    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Please review the following ${language} code for:
1. Bugs and potential issues
2. Performance improvements
3. Code style and best practices
4. Security vulnerabilities

Code:
\`\`\`${language}
${args?.code}
\`\`\``,
          },
        },
      ],
    };
  }

  if (name === 'explain_error') {
    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Explain this error and suggest how to fix it:

Error:
${args?.error}

Please provide:
1. What caused this error
2. Step-by-step fix
3. How to prevent it in the future`,
          },
        },
      ],
    };
  }

  throw new Error(`Unknown prompt: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
```

### Step 5: Configure for Claude Desktop

Create `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["path/to/dist/server.js"],
      "env": {
        "API_KEY": "your-api-key"
      }
    }
  }
}
```

Or with npx:

```json
{
  "mcpServers": {
    "my-server": {
      "command": "npx",
      "args": ["-y", "my-mcp-server"]
    }
  }
}
```

## Examples

### Example 1: Database Query Server

```typescript
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  { name: 'db-query-server', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'query_database',
      description: 'Execute a read-only SQL query',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'SQL SELECT query to execute',
          },
        },
        required: ['query'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { arguments: args } = request.params;
  const query = (args?.query as string).toLowerCase();

  // Safety check: only allow SELECT
  if (!query.trim().startsWith('select')) {
    return {
      content: [{ type: 'text', text: 'Error: Only SELECT queries allowed' }],
      isError: true,
    };
  }

  // Execute query (mock)
  const results = [
    { id: 1, name: 'Alice', email: 'alice@example.com' },
    { id: 2, name: 'Bob', email: 'bob@example.com' },
  ];

  return {
    content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
```

### Example 2: API Integration Server

```typescript
const server = new Server(
  { name: 'api-server', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'fetch_weather',
      description: 'Get current weather for a city',
      inputSchema: {
        type: 'object',
        properties: {
          city: { type: 'string', description: 'City name' },
        },
        required: ['city'],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { arguments: args } = request.params;

  const response = await fetch(
    `https://api.weather.example/current?city=${encodeURIComponent(args?.city as string)}`,
    {
      headers: { Authorization: `Bearer ${process.env.WEATHER_API_KEY}` },
    }
  );

  const data = await response.json();

  return {
    content: [
      {
        type: 'text',
        text: `Weather in ${args?.city}: ${data.temperature}°C, ${data.condition}`,
      },
    ],
  };
});
```

## Edge Cases

### Case 1: Long-Running Operations

```typescript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name } = request.params;

  if (name === 'long_operation') {
    // Send progress updates if transport supports it
    // For now, just complete the operation
    await new Promise((r) => setTimeout(r, 5000));

    return {
      content: [{ type: 'text', text: 'Operation completed' }],
    };
  }
});
```

### Case 2: Binary Content

```typescript
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  if (uri.endsWith('.png')) {
    const fs = await import('fs/promises');
    const content = await fs.readFile(uri.replace('file://', ''));

    return {
      contents: [
        {
          uri,
          mimeType: 'image/png',
          blob: content.toString('base64'),
        },
      ],
    };
  }
});
```

## Troubleshooting

### Issue 1: Server Not Connecting

**Cause**: Transport not properly initialized.

**Solution**: Ensure stdio transport is used correctly.
```typescript
const transport = new StdioServerTransport();
await server.connect(transport);
// Don't log to stdout - use stderr
console.error('Server started');
```

### Issue 2: Tool Not Found

**Cause**: Tool name mismatch between list and call handlers.

**Solution**: Use constants for tool names.
```typescript
const TOOL_NAMES = {
  CALCULATOR: 'calculator',
} as const;
```

## Best Practices

### 1. Validate All Inputs
```typescript
const parsed = InputSchema.safeParse(args);
if (!parsed.success) {
  return { content: [{ type: 'text', text: `Invalid input: ${parsed.error}` }], isError: true };
}
```

### 2. Return Structured Errors
```typescript
return {
  content: [{ type: 'text', text: JSON.stringify({ error: 'message', code: 'ERROR_CODE' }) }],
  isError: true,
};
```

### 3. Use Descriptive Tool Names
```typescript
// Good
{ name: 'search_documents', description: 'Search documents by keyword' }

// Bad  
{ name: 'search', description: 'Search' }
```

## Success Criteria

- [ ] Server starts without errors
- [ ] Tools are listed correctly in client
- [ ] Tool calls execute and return results
- [ ] Resources are accessible when requested
- [ ] Prompts render with correct arguments
- [ ] Errors are returned with isError: true

## References

- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [MCP Servers Repository](https://github.com/modelcontextprotocol/servers)
