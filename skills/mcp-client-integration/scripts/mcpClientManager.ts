/**
 * mcpClientManager.ts
 * Multi-server MCP client manager with connection pooling
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

// ============================================================================
// Types
// ============================================================================

export interface ServerConfig {
    name: string;
    command: string;
    args: string[];
    env?: Record<string, string>;
    autoReconnect?: boolean;
    maxReconnectAttempts?: number;
}

interface ToolRegistration {
    server: string;
    tool: Tool;
}

interface ServerConnection {
    client: Client;
    config: ServerConfig;
    connected: boolean;
    reconnectAttempts: number;
}

// ============================================================================
// MCP Client Manager
// ============================================================================

export class MCPClientManager {
    private connections: Map<string, ServerConnection> = new Map();
    private toolRegistry: Map<string, ToolRegistration> = new Map();
    private eventHandlers: Map<string, Set<(event: ManagerEvent) => void>> = new Map();

    /**
     * Connect to an MCP server
     */
    async connect(config: ServerConfig): Promise<void> {
        if (this.connections.has(config.name)) {
            throw new Error(`Server already connected: ${config.name}`);
        }

        const client = await this.createClient(config);

        this.connections.set(config.name, {
            client,
            config,
            connected: true,
            reconnectAttempts: 0
        });

        // Register tools
        await this.registerToolsFromServer(config.name, client);

        this.emit('connected', { server: config.name });
    }

    /**
     * Disconnect from a server
     */
    async disconnect(serverName: string): Promise<void> {
        const connection = this.connections.get(serverName);
        if (!connection) {
            throw new Error(`Server not connected: ${serverName}`);
        }

        await connection.client.close();

        // Unregister tools from this server
        for (const [toolName, reg] of this.toolRegistry) {
            if (reg.server === serverName) {
                this.toolRegistry.delete(toolName);
            }
        }

        this.connections.delete(serverName);
        this.emit('disconnected', { server: serverName });
    }

    /**
     * Disconnect from all servers
     */
    async disconnectAll(): Promise<void> {
        const servers = Array.from(this.connections.keys());
        await Promise.all(servers.map(name => this.disconnect(name)));
    }

    /**
     * Call a tool by name
     */
    async callTool(
        toolName: string,
        args: Record<string, unknown>
    ): Promise<ToolResult> {
        const registration = this.toolRegistry.get(toolName);
        if (!registration) {
            return {
                success: false,
                error: `Tool not found: ${toolName}`,
                content: []
            };
        }

        const connection = this.connections.get(registration.server);
        if (!connection || !connection.connected) {
            // Try reconnect if configured
            if (connection?.config.autoReconnect) {
                await this.reconnect(registration.server);
            } else {
                return {
                    success: false,
                    error: `Server not connected: ${registration.server}`,
                    content: []
                };
            }
        }

        try {
            const result = await connection!.client.callTool({
                name: toolName,
                arguments: args
            });

            return {
                success: true,
                content: result.content as ToolContent[],
                isError: result.isError
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);

            // Check if connection error and auto-reconnect
            if (this.isConnectionError(error) && connection?.config.autoReconnect) {
                this.emit('connectionLost', { server: registration.server });
                await this.reconnect(registration.server);

                // Retry once after reconnect
                return this.callTool(toolName, args);
            }

            return {
                success: false,
                error: errorMessage,
                content: []
            };
        }
    }

    /**
     * Get all available tools
     */
    getTools(): Tool[] {
        return Array.from(this.toolRegistry.values()).map(r => r.tool);
    }

    /**
     * Get tool names
     */
    getToolNames(): string[] {
        return Array.from(this.toolRegistry.keys());
    }

    /**
     * Get tool by name
     */
    getTool(name: string): Tool | undefined {
        return this.toolRegistry.get(name)?.tool;
    }

    /**
     * Get connected server names
     */
    getServers(): string[] {
        return Array.from(this.connections.keys());
    }

    /**
     * Check if a server is connected
     */
    isConnected(serverName: string): boolean {
        return this.connections.get(serverName)?.connected ?? false;
    }

    /**
     * Read a resource from a server
     */
    async readResource(
        serverName: string,
        uri: string
    ): Promise<ResourceResult> {
        const connection = this.connections.get(serverName);
        if (!connection) {
            return { success: false, error: `Server not connected: ${serverName}` };
        }

        try {
            const result = await connection.client.readResource({ uri });
            return {
                success: true,
                contents: result.contents
            };
        } catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : String(error)
            };
        }
    }

    /**
     * List resources from a server
     */
    async listResources(serverName: string): Promise<Resource[]> {
        const connection = this.connections.get(serverName);
        if (!connection) {
            throw new Error(`Server not connected: ${serverName}`);
        }

        const result = await connection.client.listResources();
        return result.resources;
    }

    /**
     * Subscribe to manager events
     */
    on(event: string, handler: (event: ManagerEvent) => void): void {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, new Set());
        }
        this.eventHandlers.get(event)!.add(handler);
    }

    /**
     * Unsubscribe from manager events
     */
    off(event: string, handler: (event: ManagerEvent) => void): void {
        this.eventHandlers.get(event)?.delete(handler);
    }

    // ============================================================================
    // Private Methods
    // ============================================================================

    private async createClient(config: ServerConfig): Promise<Client> {
        const transport = new StdioClientTransport({
            command: config.command,
            args: config.args,
            env: config.env
        });

        const client = new Client(
            { name: `mcp-manager-${config.name}`, version: '1.0.0' },
            { capabilities: {} }
        );

        await client.connect(transport);
        return client;
    }

    private async registerToolsFromServer(
        serverName: string,
        client: Client
    ): Promise<void> {
        const { tools } = await client.listTools();

        for (const tool of tools) {
            // Handle name collisions with prefix
            let registeredName = tool.name;
            if (this.toolRegistry.has(tool.name)) {
                registeredName = `${serverName}__${tool.name}`;
                console.warn(`Tool name collision: ${tool.name} registered as ${registeredName}`);
            }

            this.toolRegistry.set(registeredName, {
                server: serverName,
                tool: { ...tool, name: registeredName }
            });
        }
    }

    private async reconnect(serverName: string): Promise<void> {
        const connection = this.connections.get(serverName);
        if (!connection) return;

        const maxAttempts = connection.config.maxReconnectAttempts ?? 3;

        if (connection.reconnectAttempts >= maxAttempts) {
            this.emit('reconnectFailed', { server: serverName });
            throw new Error(`Max reconnect attempts reached for: ${serverName}`);
        }

        connection.reconnectAttempts++;
        connection.connected = false;

        try {
            // Close existing connection
            try {
                await connection.client.close();
            } catch {
                // Ignore close errors
            }

            // Create new connection
            const newClient = await this.createClient(connection.config);
            connection.client = newClient;
            connection.connected = true;
            connection.reconnectAttempts = 0;

            // Re-register tools
            await this.registerToolsFromServer(serverName, newClient);

            this.emit('reconnected', { server: serverName });
        } catch (error) {
            this.emit('reconnectFailed', {
                server: serverName,
                error: error instanceof Error ? error.message : String(error)
            });
            throw error;
        }
    }

    private isConnectionError(error: unknown): boolean {
        if (!(error instanceof Error)) return false;
        const message = error.message.toLowerCase();
        return message.includes('connection') ||
            message.includes('epipe') ||
            message.includes('econnrefused') ||
            message.includes('closed');
    }

    private emit(event: string, data: ManagerEvent): void {
        const handlers = this.eventHandlers.get(event);
        if (handlers) {
            for (const handler of handlers) {
                try {
                    handler(data);
                } catch (e) {
                    console.error(`Event handler error for ${event}:`, e);
                }
            }
        }
    }
}

// ============================================================================
// Types
// ============================================================================

export interface ToolContent {
    type: 'text' | 'image' | 'resource';
    text?: string;
    data?: string;
    mimeType?: string;
}

export interface ToolResult {
    success: boolean;
    content: ToolContent[];
    error?: string;
    isError?: boolean;
}

export interface ResourceResult {
    success: boolean;
    contents?: Array<{ uri: string; text?: string; blob?: string; mimeType?: string }>;
    error?: string;
}

export interface Resource {
    uri: string;
    name: string;
    description?: string;
    mimeType?: string;
}

export interface ManagerEvent {
    server: string;
    error?: string;
}

export default MCPClientManager;
