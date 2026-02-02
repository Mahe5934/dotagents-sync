---
name: mcp-client-integration
description: Connect MCP clients to servers, handle tool calls, read resources, and manage server lifecycle. Use when building applications that consume MCP servers.
license: Apache-2.0
compatibility: Designed for MCP SDK 1.0+. Works with Node.js 18+ or Bun 1.0+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: mcp
  category: infrastructure
  runtime: nodejs
  platform: multi
  tags: [mcp, client, integration, tools, resources, ai-agent]
allowed-tools: Bash(npm:*) Bash(git:*) Read Write
---

# MCP Client Integration

## When to use this skill

Use this skill when building applications that need to connect to MCP servers and use their tools and resources.

**Primary Use Cases:**
- Building AI agent frameworks that use MCP servers
- Creating custom MCP clients
- Integrating MCP tools into existing applications
- Managing multiple MCP server connections

**Trigger Keywords:**
MCP client, connect MCP, call tool, read resource, MCP integration, stdio client, server connection

## Prerequisites

### Required Packages
```bash
npm install @modelcontextprotocol/sdk
```

## Instructions

### Step 1: Create Basic Client

```typescript
// client.ts
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async function createClient(
  command: string,
  args: string[]
): Promise<Client> {
  const transport = new StdioClientTransport({
    command,
    args,
  });

  const client = new Client(
    { name: 'my-client', version: '1.0.0' },
    { capabilities: {} }
  );

  await client.connect(transport);
  return client;
}

// Usage
const client = await createClient('node', ['path/to/server.js']);

// List available tools
const { tools } = await client.listTools();
console.log('Available tools:', tools.map((t) => t.name));

// Call a tool
const result = await client.callTool({
  name: 'greet',
  arguments: { name: 'World' },
});
console.log('Result:', result.content);

// Close connection
await client.close();
```

### Step 2: Manage Multiple Servers

```typescript
// multiServerClient.ts
interface ServerConfig {
  name: string;
  command: string;
  args: string[];
  env?: Record<string, string>;
}

class MCPClientManager {
  private clients: Map<string, Client> = new Map();
  private toolRegistry: Map<string, { server: string; tool: Tool }> = new Map();

  async connectServer(config: ServerConfig): Promise<void> {
    const transport = new StdioClientTransport({
      command: config.command,
      args: config.args,
      env: config.env,
    });

    const client = new Client(
      { name: `client-${config.name}`, version: '1.0.0' },
      { capabilities: {} }
    );

    await client.connect(transport);
    this.clients.set(config.name, client);

    // Register tools from this server
    const { tools } = await client.listTools();
    for (const tool of tools) {
      this.toolRegistry.set(tool.name, { server: config.name, tool });
    }

    console.log(`Connected to ${config.name} with ${tools.length} tools`);
  }

  async callTool(
    toolName: string,
    args: Record<string, unknown>
  ): Promise<unknown> {
    const registration = this.toolRegistry.get(toolName);
    if (!registration) {
      throw new Error(`Tool not found: ${toolName}`);
    }

    const client = this.clients.get(registration.server);
    if (!client) {
      throw new Error(`Server not connected: ${registration.server}`);
    }

    return client.callTool({ name: toolName, arguments: args });
  }

  getAvailableTools(): string[] {
    return Array.from(this.toolRegistry.keys());
  }

  async disconnectAll(): Promise<void> {
    for (const [name, client] of this.clients) {
      await client.close();
      console.log(`Disconnected from ${name}`);
    }
    this.clients.clear();
    this.toolRegistry.clear();
  }
}

// Usage
const manager = new MCPClientManager();

await manager.connectServer({
  name: 'filesystem',
  command: 'npx',
  args: ['-y', '@modelcontextprotocol/server-filesystem', '/path/to/dir'],
});

await manager.connectServer({
  name: 'github',
  command: 'npx',
  args: ['-y', '@modelcontextprotocol/server-github'],
  env: { GITHUB_TOKEN: process.env.GITHUB_TOKEN },
});

console.log('All tools:', manager.getAvailableTools());
```

### Step 3: Read Resources

```typescript
// resourceClient.ts
async function readResource(client: Client, uri: string): Promise<string> {
  const { contents } = await client.readResource({ uri });

  if (contents.length === 0) {
    throw new Error(`Empty resource: ${uri}`);
  }

  const content = contents[0];

  if ('text' in content) {
    return content.text;
  }

  if ('blob' in content) {
    return Buffer.from(content.blob, 'base64').toString('utf-8');
  }

  throw new Error('Unknown content format');
}

// List and read resources
async function exploreResources(client: Client): Promise<void> {
  const { resources } = await client.listResources();

  for (const resource of resources) {
    console.log(`\n=== ${resource.name} ===`);
    console.log(`URI: ${resource.uri}`);
    console.log(`Type: ${resource.mimeType}`);

    try {
      const content = await readResource(client, resource.uri);
      console.log(`Content:\n${content.slice(0, 500)}...`);
    } catch (error) {
      console.error(`Failed to read: ${error}`);
    }
  }
}
```

### Step 4: Handle Prompts

```typescript
// promptClient.ts
async function usePrompt(
  client: Client,
  promptName: string,
  args: Record<string, string>
): Promise<string> {
  const { messages } = await client.getPrompt({
    name: promptName,
    arguments: args,
  });

  // Convert messages to format for LLM
  return messages
    .map((m) => {
      const content = m.content;
      if (content.type === 'text') {
        return `${m.role}: ${content.text}`;
      }
      return `${m.role}: [resource: ${content.resource?.uri}]`;
    })
    .join('\n');
}

// Usage
const prompt = await usePrompt(client, 'code_review', {
  code: 'function add(a, b) { return a + b; }',
  language: 'javascript',
});
console.log(prompt);
```

### Step 5: Subscribe to Resource Changes

```typescript
// subscriptionClient.ts
async function watchResource(
  client: Client,
  uri: string,
  onChange: (content: string) => void
): Promise<() => Promise<void>> {
  // Subscribe to changes
  await client.subscribeResource({ uri });

  // Set up notification handler
  client.setNotificationHandler(
    { method: 'notifications/resources/updated' },
    async (notification) => {
      if (notification.params.uri === uri) {
        const content = await readResource(client, uri);
        onChange(content);
      }
    }
  );

  // Return unsubscribe function
  return async () => {
    await client.unsubscribeResource({ uri });
  };
}

// Usage
const unsubscribe = await watchResource(
  client,
  'config://live',
  (content) => {
    console.log('Config changed:', content);
  }
);

// Later...
await unsubscribe();
```

## Examples

### Example 1: AI Agent with MCP Tools

```typescript
import Anthropic from '@anthropic-ai/sdk';

class MCPPoweredAgent {
  private anthropic: Anthropic;
  private mcpManager: MCPClientManager;

  constructor() {
    this.anthropic = new Anthropic();
    this.mcpManager = new MCPClientManager();
  }

  async initialize(): Promise<void> {
    await this.mcpManager.connectServer({
      name: 'filesystem',
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-filesystem', '.'],
    });
  }

  async run(userMessage: string): Promise<string> {
    const tools = this.mcpManager.getAvailableTools();

    const response = await this.anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      tools: tools.map((name) => ({
        name,
        description: 'Tool from MCP server',
        input_schema: { type: 'object' as const, properties: {} },
      })),
      messages: [{ role: 'user', content: userMessage }],
    });

    // Handle tool use
    const toolUse = response.content.find((b) => b.type === 'tool_use');
    if (toolUse && toolUse.type === 'tool_use') {
      const result = await this.mcpManager.callTool(
        toolUse.name,
        toolUse.input as Record<string, unknown>
      );
      return JSON.stringify(result);
    }

    const text = response.content.find((b) => b.type === 'text');
    return text?.type === 'text' ? text.text : '';
  }
}
```

### Example 2: Resource Browser

```typescript
async function browseServerResources(serverCommand: string): Promise<void> {
  const client = await createClient('npx', ['-y', serverCommand]);

  const { resources } = await client.listResources();
  const { resourceTemplates } = await client.listResourceTemplates();

  console.log('=== Static Resources ===');
  for (const r of resources) {
    console.log(`- ${r.name}: ${r.uri}`);
  }

  console.log('\n=== Resource Templates ===');
  for (const t of resourceTemplates) {
    console.log(`- ${t.name}: ${t.uriTemplate}`);
  }

  await client.close();
}
```

## Edge Cases

### Case 1: Server Crashes

```typescript
class ResilientClient {
  private client: Client | null = null;
  private config: ServerConfig;
  private reconnecting = false;

  async connect(): Promise<void> {
    this.client = await createClient(this.config.command, this.config.args);
  }

  async callTool(name: string, args: unknown): Promise<unknown> {
    if (!this.client) {
      await this.reconnect();
    }

    try {
      return await this.client!.callTool({ name, arguments: args });
    } catch (error) {
      if (this.isConnectionError(error)) {
        await this.reconnect();
        return await this.client!.callTool({ name, arguments: args });
      }
      throw error;
    }
  }

  private async reconnect(): Promise<void> {
    if (this.reconnecting) {
      await this.waitForReconnect();
      return;
    }

    this.reconnecting = true;
    this.client = null;
    await this.connect();
    this.reconnecting = false;
  }

  private isConnectionError(error: unknown): boolean {
    return error instanceof Error && 
           (error.message.includes('connection') || 
            error.message.includes('EPIPE'));
  }
}
```

### Case 2: Timeout Handling

```typescript
async function callToolWithTimeout(
  client: Client,
  name: string,
  args: unknown,
  timeoutMs: number
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await client.callTool(
      { name, arguments: args },
      { signal: controller.signal }
    );
  } finally {
    clearTimeout(timeout);
  }
}
```

## Troubleshooting

### Issue 1: Server Not Starting

**Cause**: Wrong command or missing dependencies.

**Solution**: Test command manually.
```bash
npx -y @modelcontextprotocol/server-filesystem /tmp
```

### Issue 2: Tool Not Found

**Cause**: Server doesn't expose that tool.

**Solution**: List tools first.
```typescript
const { tools } = await client.listTools();
console.log(tools.map(t => t.name));
```

## Best Practices

### 1. Use Connection Pooling
```typescript
const clientPool = new Map<string, Client>();

async function getClient(serverId: string): Promise<Client> {
  if (!clientPool.has(serverId)) {
    clientPool.set(serverId, await createClient(...));
  }
  return clientPool.get(serverId)!;
}
```

### 2. Validate Tool Inputs
```typescript
const tool = tools.find(t => t.name === toolName);
const schema = tool?.inputSchema;
// Validate args against schema before calling
```

### 3. Log All Interactions
```typescript
async function callToolLogged(name: string, args: unknown): Promise<unknown> {
  console.log(`[MCP] Calling ${name}`, args);
  const start = Date.now();
  const result = await client.callTool({ name, arguments: args });
  console.log(`[MCP] ${name} completed in ${Date.now() - start}ms`);
  return result;
}
```

## Success Criteria

- [ ] Client connects to server successfully
- [ ] Tools are discovered and callable
- [ ] Resources are readable
- [ ] Prompts are rendered correctly
- [ ] Reconnection works after failures
- [ ] Multiple servers can be managed

## References

- [MCP Client Specification](https://spec.modelcontextprotocol.io/specification/client/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
