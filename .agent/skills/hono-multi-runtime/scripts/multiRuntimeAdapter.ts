/**
 * multiRuntimeAdapter.ts
 * Hono multi-runtime adapter utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type Runtime = 'node' | 'bun' | 'deno' | 'cloudflare' | 'vercel' | 'unknown';

export interface RuntimeInfo {
    runtime: Runtime;
    version?: string;
    features: {
        nativeKV: boolean;
        nativeSqlite: boolean;
        fileSystem: boolean;
        webCrypto: boolean;
        webStreams: boolean;
    };
}

// ============================================================================
// Runtime Detection
// ============================================================================

export function detectRuntime(): Runtime {
    // Cloudflare Workers
    if (typeof (globalThis as any).caches !== 'undefined' &&
        typeof (globalThis as any).addEventListener === 'function' &&
        typeof process === 'undefined') {
        return 'cloudflare';
    }

    // Bun
    if (typeof (globalThis as any).Bun !== 'undefined') {
        return 'bun';
    }

    // Deno
    if (typeof (globalThis as any).Deno !== 'undefined') {
        return 'deno';
    }

    // Vercel Edge
    if (typeof (globalThis as any).EdgeRuntime !== 'undefined') {
        return 'vercel';
    }

    // Node.js
    if (typeof process !== 'undefined' && process.versions?.node) {
        return 'node';
    }

    return 'unknown';
}

export function getRuntimeInfo(): RuntimeInfo {
    const runtime = detectRuntime();

    const baseFeatures = {
        nativeKV: false,
        nativeSqlite: false,
        fileSystem: true,
        webCrypto: typeof crypto !== 'undefined',
        webStreams: typeof ReadableStream !== 'undefined'
    };

    switch (runtime) {
        case 'node':
            return {
                runtime,
                version: process.versions.node,
                features: { ...baseFeatures }
            };

        case 'bun':
            return {
                runtime,
                version: (globalThis as any).Bun.version,
                features: {
                    ...baseFeatures,
                    nativeSqlite: true
                }
            };

        case 'deno':
            return {
                runtime,
                version: (globalThis as any).Deno.version.deno,
                features: {
                    ...baseFeatures,
                    nativeKV: true
                }
            };

        case 'cloudflare':
            return {
                runtime,
                features: {
                    ...baseFeatures,
                    nativeKV: true,
                    fileSystem: false
                }
            };

        case 'vercel':
            return {
                runtime,
                features: {
                    ...baseFeatures,
                    fileSystem: false
                }
            };

        default:
            return { runtime, features: baseFeatures };
    }
}

// ============================================================================
// Environment Access
// ============================================================================

export function getEnv(key: string, context?: any): string | undefined {
    const runtime = detectRuntime();

    // Cloudflare: from context
    if (runtime === 'cloudflare' && context?.env) {
        return context.env[key];
    }

    // Bun
    if (runtime === 'bun') {
        return (globalThis as any).Bun.env[key];
    }

    // Deno
    if (runtime === 'deno') {
        return (globalThis as any).Deno.env.get(key);
    }

    // Node.js / Vercel
    if (typeof process !== 'undefined') {
        return process.env[key];
    }

    return undefined;
}

export function requireEnv(key: string, context?: any): string {
    const value = getEnv(key, context);
    if (value === undefined) {
        throw new Error(`Required environment variable '${key}' is not set`);
    }
    return value;
}

// ============================================================================
// Entry Point Generators
// ============================================================================

export function generateNodeEntry(appPath: string): string {
    return `import { serve } from '@hono/node-server';
import app from '${appPath}';

const port = parseInt(process.env.PORT || '3000', 10);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(\`Server running on http://localhost:\${info.port}\`);
});
`;
}

export function generateBunEntry(appPath: string): string {
    return `import app from '${appPath}';

const port = parseInt(Bun.env.PORT || '3000', 10);

export default {
  port,
  fetch: app.fetch
};

console.log(\`Server running on http://localhost:\${port}\`);
`;
}

export function generateDenoEntry(appPath: string): string {
    return `import app from '${appPath}';

const port = parseInt(Deno.env.get('PORT') || '3000', 10);

Deno.serve({ port }, app.fetch);
console.log(\`Server running on http://localhost:\${port}\`);
`;
}

export function generateCloudflareEntry(appPath: string): string {
    return `import app from '${appPath}';

export default app;
`;
}

export function generateVercelEntry(appPath: string): string {
    return `import app from '${appPath}';

export const GET = app.fetch;
export const POST = app.fetch;
export const PUT = app.fetch;
export const PATCH = app.fetch;
export const DELETE = app.fetch;
export const OPTIONS = app.fetch;
`;
}

// ============================================================================
// Platform Config Generators
// ============================================================================

export function generateWranglerConfig(name: string): string {
    return `name = "${name}"
main = "src/entry/cloudflare.ts"
compatibility_date = "${new Date().toISOString().split('T')[0]}"

# [vars]
# API_KEY = ""

# [[kv_namespaces]]
# binding = "KV"
# id = "your-kv-namespace-id"
`;
}

export function generateDenoConfig(): string {
    return `{
  "tasks": {
    "start": "deno run --allow-net --allow-env src/entry/deno.ts"
  },
  "imports": {
    "hono": "https://deno.land/x/hono/mod.ts"
  }
}
`;
}

// ============================================================================
// Runtime Polyfills
// ============================================================================

export async function ensureGlobals(): Promise<void> {
    const runtime = detectRuntime();

    if (runtime === 'node') {
        // Ensure fetch is available (Node 18+ has it, but just in case)
        if (typeof globalThis.fetch === 'undefined') {
            const { default: fetch } = await import('node-fetch');
            (globalThis as any).fetch = fetch;
        }
    }
}

// ============================================================================
// Starter Template
// ============================================================================

export function generateStarterApp(): string {
    return `import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';

// Create app with typed environment
type Bindings = {
  // Add your environment variables here
  API_KEY?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Middleware
app.use('*', logger());
app.use('*', cors());
app.use('*', prettyJSON());

// Routes
app.get('/', (c) => {
  return c.json({
    message: 'Hello Hono!',
    docs: '/api'
  });
});

app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

// API routes
const api = new Hono<{ Bindings: Bindings }>();

api.get('/info', (c) => {
  return c.json({
    version: '1.0.0',
    environment: c.env.API_KEY ? 'configured' : 'default'
  });
});

app.route('/api', api);

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not Found' }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Internal Server Error' }, 500);
});

export default app;
`;
}

export default {
    detectRuntime,
    getRuntimeInfo,
    getEnv,
    requireEnv,
    generateNodeEntry,
    generateBunEntry,
    generateDenoEntry,
    generateCloudflareEntry,
    generateVercelEntry,
    generateWranglerConfig,
    generateDenoConfig,
    generateStarterApp
};
