/**
 * resourceServer.ts
 * Complete example MCP resource server with static, dynamic, and binary resources
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    ListResourcesRequestSchema,
    ListResourceTemplatesRequestSchema,
    ReadResourceRequestSchema,
    SubscribeRequestSchema,
    UnsubscribeRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import * as fs from 'fs/promises';
import * as path from 'path';

// ============================================================================
// Server Setup
// ============================================================================

const server = new Server(
    { name: 'example-resource-server', version: '1.0.0' },
    {
        capabilities: {
            resources: {
                subscribe: true,
                listChanged: true
            }
        }
    }
);

// ============================================================================
// Static Resources
// ============================================================================

const STATIC_RESOURCES = [
    {
        uri: 'config://app/settings',
        name: 'Application Settings',
        description: 'Current application configuration',
        mimeType: 'application/json'
    },
    {
        uri: 'docs://api/readme',
        name: 'API Documentation',
        description: 'API usage documentation',
        mimeType: 'text/markdown'
    },
    {
        uri: 'schema://database/users',
        name: 'Users Schema',
        description: 'Database schema for users table',
        mimeType: 'application/json'
    }
];

// Content handlers for static resources
const STATIC_CONTENT: Record<string, () => string> = {
    'config://app/settings': () => JSON.stringify({
        theme: 'dark',
        language: 'en',
        features: {
            darkMode: true,
            notifications: true,
            analytics: false
        },
        version: '1.0.0'
    }, null, 2),

    'docs://api/readme': () => `# API Documentation

## Overview
This API provides access to user management and data operations.

## Authentication
All requests require a Bearer token in the Authorization header.

## Endpoints
- GET /users - List all users
- POST /users - Create a new user
- GET /users/:id - Get user by ID
- PUT /users/:id - Update user
- DELETE /users/:id - Delete user

## Rate Limits
- 100 requests per minute per API key
`,

    'schema://database/users': () => JSON.stringify({
        table: 'users',
        columns: [
            { name: 'id', type: 'uuid', primaryKey: true },
            { name: 'email', type: 'varchar(255)', unique: true },
            { name: 'name', type: 'varchar(255)', nullable: true },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', nullable: true }
        ],
        indexes: [
            { name: 'users_email_idx', column: 'email' }
        ]
    }, null, 2)
};

// ============================================================================
// Resource Templates
// ============================================================================

const RESOURCE_TEMPLATES = [
    {
        uriTemplate: 'file://project/{path}',
        name: 'Project File',
        description: 'Read any file from the project directory',
        mimeType: 'text/plain'
    },
    {
        uriTemplate: 'db://tables/{table}/schema',
        name: 'Table Schema',
        description: 'Get schema for any database table',
        mimeType: 'application/json'
    },
    {
        uriTemplate: 'user://{userId}/profile',
        name: 'User Profile',
        description: 'Get user profile data',
        mimeType: 'application/json'
    }
];

// ============================================================================
// Subscriptions
// ============================================================================

const subscriptions = new Map<string, Set<string>>();

async function notifyResourceChanged(uri: string): Promise<void> {
    if (subscriptions.has(uri) && subscriptions.get(uri)!.size > 0) {
        await server.notification({
            method: 'notifications/resources/updated',
            params: { uri }
        });
    }
}

// ============================================================================
// Request Handlers
// ============================================================================

// List static resources
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: STATIC_RESOURCES
}));

// List resource templates
server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => ({
    resourceTemplates: RESOURCE_TEMPLATES
}));

// Read resource content
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params;

    // Check static resources first
    const staticHandler = STATIC_CONTENT[uri];
    if (staticHandler) {
        const resource = STATIC_RESOURCES.find(r => r.uri === uri);
        return {
            contents: [{
                uri,
                mimeType: resource?.mimeType || 'text/plain',
                text: staticHandler()
            }]
        };
    }

    // Handle file:// URIs
    const fileMatch = uri.match(/^file:\/\/project\/(.+)$/);
    if (fileMatch) {
        const filePath = fileMatch[1];
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            const ext = path.extname(filePath).toLowerCase();
            const mimeType = getMimeType(ext);

            return {
                contents: [{ uri, mimeType, text: content }]
            };
        } catch (error) {
            return {
                contents: [{
                    uri,
                    mimeType: 'application/json',
                    text: JSON.stringify({ error: 'File not found', path: filePath })
                }]
            };
        }
    }

    // Handle db:// schema URIs
    const dbMatch = uri.match(/^db:\/\/tables\/(.+)\/schema$/);
    if (dbMatch) {
        const tableName = dbMatch[1];
        return {
            contents: [{
                uri,
                mimeType: 'application/json',
                text: JSON.stringify({
                    table: tableName,
                    columns: [
                        { name: 'id', type: 'uuid', primaryKey: true },
                        { name: 'created_at', type: 'timestamp' }
                    ],
                    note: 'This is a mock schema response'
                }, null, 2)
            }]
        };
    }

    // Handle user:// profile URIs
    const userMatch = uri.match(/^user:\/\/(.+)\/profile$/);
    if (userMatch) {
        const userId = userMatch[1];
        return {
            contents: [{
                uri,
                mimeType: 'application/json',
                text: JSON.stringify({
                    id: userId,
                    name: `User ${userId}`,
                    email: `user${userId}@example.com`,
                    createdAt: new Date().toISOString()
                }, null, 2)
            }]
        };
    }

    throw new Error(`Unknown resource: ${uri}`);
});

// Handle subscriptions
server.setRequestHandler(SubscribeRequestSchema, async (request) => {
    const { uri } = request.params;

    if (!subscriptions.has(uri)) {
        subscriptions.set(uri, new Set());
    }
    subscriptions.get(uri)!.add('current-client');

    console.error(`Subscribed to: ${uri}`);
    return {};
});

server.setRequestHandler(UnsubscribeRequestSchema, async (request) => {
    const { uri } = request.params;
    subscriptions.get(uri)?.delete('current-client');
    console.error(`Unsubscribed from: ${uri}`);
    return {};
});

// ============================================================================
// Helpers
// ============================================================================

function getMimeType(ext: string): string {
    const mimeTypes: Record<string, string> = {
        '.json': 'application/json',
        '.yaml': 'application/yaml',
        '.yml': 'application/yaml',
        '.md': 'text/markdown',
        '.txt': 'text/plain',
        '.ts': 'text/typescript',
        '.js': 'text/javascript',
        '.html': 'text/html',
        '.css': 'text/css',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml'
    };
    return mimeTypes[ext] || 'text/plain';
}

// ============================================================================
// Start Server
// ============================================================================

async function main(): Promise<void> {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Example resource server running on stdio');

    // Simulate config changes every 30 seconds (for demo)
    setInterval(() => {
        notifyResourceChanged('config://app/settings');
    }, 30000);
}

main().catch(console.error);

export { notifyResourceChanged };
