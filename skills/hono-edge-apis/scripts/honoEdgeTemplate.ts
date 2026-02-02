/**
 * honoEdgeTemplate.ts
 * Template generator for Hono edge API projects
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export type EdgeRuntime = 'cloudflare' | 'deno' | 'bun' | 'nodejs' | 'vercel';

export interface HonoConfig {
    name: string;
    runtime: EdgeRuntime;
    resources: string[];
    features: ('jwt' | 'cors' | 'logger' | 'validator' | 'cache')[];
}

// ============================================================================
// App Generator
// ============================================================================

export function generateHonoApp(config: HonoConfig): string {
    const imports = generateImports(config);
    const middleware = generateMiddleware(config);
    const routes = generateRoutes(config.resources);
    const exportStatement = generateExport(config.runtime);

    return `/**
 * Hono Edge API
 * Runtime: ${config.runtime}
 * 
 * Created: ${new Date().toISOString().split('T')[0]}
 */

${imports}

const app = new Hono();

${middleware}

// Health check
app.get('/health', (c) => c.json({ status: 'ok', runtime: '${config.runtime}' }));

${routes}

// 404 handler
app.notFound((c) => c.json({ error: 'Not Found' }, 404));

// Error handler
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Internal Server Error' }, 500);
});

${exportStatement}
`;
}

function generateImports(config: HonoConfig): string {
    const imports = ["import { Hono } from 'hono';"];

    if (config.features.includes('cors')) {
        imports.push("import { cors } from 'hono/cors';");
    }
    if (config.features.includes('logger')) {
        imports.push("import { logger } from 'hono/logger';");
    }
    if (config.features.includes('jwt')) {
        imports.push("import { jwt } from 'hono/jwt';");
    }
    if (config.features.includes('validator')) {
        imports.push("import { zValidator } from '@hono/zod-validator';");
        imports.push("import { z } from 'zod';");
    }
    if (config.features.includes('cache')) {
        imports.push("import { cache } from 'hono/cache';");
    }

    return imports.join('\n');
}

function generateMiddleware(config: HonoConfig): string {
    const middleware: string[] = [];

    if (config.features.includes('logger')) {
        middleware.push("app.use('*', logger());");
    }
    if (config.features.includes('cors')) {
        middleware.push("app.use('*', cors());");
    }
    if (config.features.includes('cache')) {
        middleware.push(`app.use('/api/*', cache({
  cacheName: '${config.name}-cache',
  cacheControl: 'max-age=60'
}));`);
    }

    return middleware.length > 0 ? `// Middleware\n${middleware.join('\n')}\n` : '';
}

function generateRoutes(resources: string[]): string {
    return resources.map(resource => {
        const plural = `${resource.toLowerCase()}s`;
        const singular = resource.toLowerCase();
        const capitalized = capitalize(resource);

        return `// ${capitalized} routes
const ${plural} = new Hono();

${plural}.get('/', (c) => {
  return c.json({ ${plural}: [] });
});

${plural}.get('/:id', (c) => {
  const id = c.req.param('id');
  return c.json({ id, name: 'Example ${capitalized}' });
});

${plural}.post('/', async (c) => {
  const body = await c.req.json();
  return c.json({ id: crypto.randomUUID(), ...body }, 201);
});

${plural}.put('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  return c.json({ id, ...body });
});

${plural}.delete('/:id', (c) => {
  return c.body(null, 204);
});

app.route('/api/${plural}', ${plural});
`;
    }).join('\n');
}

function generateExport(runtime: EdgeRuntime): string {
    switch (runtime) {
        case 'cloudflare':
            return 'export default app;';
        case 'deno':
            return `Deno.serve(app.fetch);`;
        case 'bun':
            return `export default {
  port: 3000,
  fetch: app.fetch
};`;
        case 'nodejs':
            return `import { serve } from '@hono/node-server';
serve({ fetch: app.fetch, port: 3000 });`;
        case 'vercel':
            return `export const GET = app.fetch;
export const POST = app.fetch;
export const PUT = app.fetch;
export const DELETE = app.fetch;`;
        default:
            return 'export default app;';
    }
}

// ============================================================================
// Wrangler Config Generator
// ============================================================================

export function generateWranglerConfig(config: HonoConfig): string {
    return `name = "${config.name}"
main = "src/index.ts"
compatibility_date = "${new Date().toISOString().split('T')[0]}"

[build]
command = "npm run build"

# [vars]
# API_KEY = ""

# [[kv_namespaces]]
# binding = "MY_KV"
# id = "your-kv-namespace-id"
`;
}

// ============================================================================
// Package.json Generator
// ============================================================================

export function generatePackageJson(config: HonoConfig): string {
    const scripts: Record<string, string> = {
        dev: getDevScript(config.runtime),
        build: 'tsc',
        deploy: getDeployScript(config.runtime)
    };

    const dependencies: Record<string, string> = {
        hono: '^4.0.0'
    };

    if (config.features.includes('validator')) {
        dependencies['@hono/zod-validator'] = '^0.2.0';
        dependencies['zod'] = '^3.22.0';
    }

    if (config.runtime === 'nodejs') {
        dependencies['@hono/node-server'] = '^1.4.0';
    }

    const devDependencies: Record<string, string> = {
        typescript: '^5.0.0',
        '@types/node': '^20.0.0'
    };

    if (config.runtime === 'cloudflare') {
        devDependencies['wrangler'] = '^3.0.0';
        devDependencies['@cloudflare/workers-types'] = '^4.0.0';
    }

    return JSON.stringify({
        name: config.name,
        version: '1.0.0',
        type: 'module',
        scripts,
        dependencies,
        devDependencies
    }, null, 2);
}

function getDevScript(runtime: EdgeRuntime): string {
    switch (runtime) {
        case 'cloudflare':
            return 'wrangler dev';
        case 'deno':
            return 'deno run --allow-net src/index.ts';
        case 'bun':
            return 'bun run src/index.ts';
        case 'nodejs':
            return 'tsx src/index.ts';
        default:
            return 'tsx src/index.ts';
    }
}

function getDeployScript(runtime: EdgeRuntime): string {
    switch (runtime) {
        case 'cloudflare':
            return 'wrangler deploy';
        case 'deno':
            return 'deployctl deploy --project=$PROJECT src/index.ts';
        case 'vercel':
            return 'vercel';
        default:
            return 'echo "Manual deployment required"';
    }
}

// ============================================================================
// Helpers
// ============================================================================

function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ============================================================================
// Example
// ============================================================================

export const EXAMPLE_CONFIG: HonoConfig = {
    name: 'my-edge-api',
    runtime: 'cloudflare',
    resources: ['User', 'Product'],
    features: ['cors', 'logger', 'validator']
};

export default { generateHonoApp, generateWranglerConfig, generatePackageJson };
