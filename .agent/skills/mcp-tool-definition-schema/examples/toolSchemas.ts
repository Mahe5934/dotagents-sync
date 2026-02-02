/**
 * toolSchemas.ts
 * Reference tool schema definitions using Zod
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { z } from 'zod';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

// ============================================================================
// Common Schema Patterns
// ============================================================================

/**
 * Pagination schema - reusable for list endpoints
 */
export const PaginationSchema = z.object({
    limit: z.number().min(1).max(100).default(10)
        .describe('Maximum number of results to return'),
    offset: z.number().min(0).default(0)
        .describe('Number of results to skip'),
    cursor: z.string().optional()
        .describe('Pagination cursor for next page'),
});

/**
 * File path schema with validation
 */
export const FilePathSchema = z.object({
    path: z.string().min(1)
        .describe('File path relative to project root'),
    encoding: z.enum(['utf-8', 'base64', 'binary']).default('utf-8')
        .describe('File encoding'),
});

/**
 * HTTP request schema
 */
export const HttpRequestSchema = z.object({
    url: z.string().url()
        .describe('Full URL to request'),
    method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']).default('GET')
        .describe('HTTP method'),
    headers: z.record(z.string()).optional()
        .describe('Request headers as key-value pairs'),
    body: z.string().optional()
        .describe('Request body (for POST/PUT/PATCH)'),
    timeout: z.number().min(1000).max(60000).default(10000)
        .describe('Timeout in milliseconds'),
});

/**
 * Database query schema
 */
export const DatabaseQuerySchema = z.object({
    query: z.string().min(1)
        .describe('SQL query to execute'),
    params: z.array(z.unknown()).optional()
        .describe('Query parameters for prepared statement'),
    database: z.string().optional()
        .describe('Database name (uses default if not specified)'),
});

// ============================================================================
// Tool Definition Helpers
// ============================================================================

/**
 * Convert Zod schema to JSON Schema for MCP
 */
export function zodToJsonSchema(schema: z.ZodTypeAny): object {
    // Simplified conversion - in production use zod-to-json-schema package
    const shape = (schema as z.ZodObject<z.ZodRawShape>)._def.shape?.();
    if (!shape) return { type: 'object', properties: {} };

    const properties: Record<string, object> = {};
    const required: string[] = [];

    for (const [key, value] of Object.entries(shape)) {
        const zodValue = value as z.ZodTypeAny;
        const description = zodValue._def.description || '';

        if (!zodValue.isOptional()) {
            required.push(key);
        }

        properties[key] = {
            type: getZodType(zodValue),
            description,
        };
    }

    return {
        type: 'object',
        properties,
        required: required.length > 0 ? required : undefined,
    };
}

function getZodType(schema: z.ZodTypeAny): string {
    const typeName = schema._def.typeName;
    switch (typeName) {
        case 'ZodString': return 'string';
        case 'ZodNumber': return 'number';
        case 'ZodBoolean': return 'boolean';
        case 'ZodArray': return 'array';
        case 'ZodObject': return 'object';
        default: return 'string';
    }
}

/**
 * Create MCP tool definition from Zod schema
 */
export function createTool(
    name: string,
    description: string,
    schema: z.ZodObject<z.ZodRawShape>
): Tool {
    return {
        name,
        description,
        inputSchema: zodToJsonSchema(schema) as Tool['inputSchema'],
    };
}

// ============================================================================
// Example Tool Definitions
// ============================================================================

/**
 * File operations tool
 */
export const ReadFileTool = createTool(
    'read_file',
    `Read contents of a file.
  
Returns the file content as text or base64 depending on encoding.
Throws error if file doesn't exist or is not readable.`,
    FilePathSchema
);

/**
 * Search tool with filters
 */
export const SearchTool = createTool(
    'search',
    `Search for files or content.

Examples:
- Search files: query="*.ts", type="file"
- Search content: query="function", type="content"
- With filters: query="error", include=["src"], exclude=["node_modules"]`,
    z.object({
        query: z.string().min(1)
            .describe('Search query (glob pattern for files, regex for content)'),
        type: z.enum(['file', 'content']).default('file')
            .describe('Search type: file names or file content'),
        include: z.array(z.string()).optional()
            .describe('Paths to include in search'),
        exclude: z.array(z.string()).optional()
            .describe('Paths to exclude from search'),
        caseSensitive: z.boolean().default(false)
            .describe('Whether search is case sensitive'),
        maxResults: z.number().min(1).max(1000).default(100)
            .describe('Maximum results to return'),
    })
);

/**
 * Code analysis tool
 */
export const AnalyzeCodeTool = createTool(
    'analyze_code',
    `Analyze source code for issues.

Performs static analysis including:
- Syntax errors
- Security vulnerabilities
- Performance issues
- Style violations

Returns issues with severity, location, and suggested fixes.`,
    z.object({
        files: z.array(z.string()).min(1)
            .describe('File paths to analyze'),
        checks: z.array(z.enum(['syntax', 'security', 'performance', 'style']))
            .default(['syntax'])
            .describe('Types of checks to perform'),
        severity: z.enum(['error', 'warning', 'info']).default('warning')
            .describe('Minimum severity to report'),
        autoFix: z.boolean().default(false)
            .describe('Attempt to automatically fix issues'),
    })
);

/**
 * Git operations tool
 */
export const GitTool = createTool(
    'git',
    `Execute git operations.

Supported operations:
- status: Get current status
- diff: Show changes
- log: Show commit history
- branch: List or create branches`,
    z.object({
        operation: z.enum(['status', 'diff', 'log', 'branch', 'checkout', 'commit'])
            .describe('Git operation to perform'),
        args: z.array(z.string()).optional()
            .describe('Additional arguments for the operation'),
        path: z.string().optional()
            .describe('Path to limit operation to'),
    })
);

// ============================================================================
// Export all tools as array
// ============================================================================

export const ALL_TOOLS: Tool[] = [
    ReadFileTool,
    SearchTool,
    AnalyzeCodeTool,
    GitTool,
];

export default ALL_TOOLS;
