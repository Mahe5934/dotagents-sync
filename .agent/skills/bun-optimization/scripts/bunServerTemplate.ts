/**
 * bunServerTemplate.ts
 * Template for Bun-optimized server applications
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface Route {
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    path: string;
    handler: RouteHandler;
}

export type RouteHandler = (req: Request, params: Record<string, string>) => Response | Promise<Response>;

// ============================================================================
// Router
// ============================================================================

export class BunRouter {
    private routes: Route[] = [];

    get(path: string, handler: RouteHandler): this {
        this.routes.push({ method: 'GET', path, handler });
        return this;
    }

    post(path: string, handler: RouteHandler): this {
        this.routes.push({ method: 'POST', path, handler });
        return this;
    }

    put(path: string, handler: RouteHandler): this {
        this.routes.push({ method: 'PUT', path, handler });
        return this;
    }

    patch(path: string, handler: RouteHandler): this {
        this.routes.push({ method: 'PATCH', path, handler });
        return this;
    }

    delete(path: string, handler: RouteHandler): this {
        this.routes.push({ method: 'DELETE', path, handler });
        return this;
    }

    match(method: string, pathname: string): { handler: RouteHandler; params: Record<string, string> } | null {
        for (const route of this.routes) {
            if (route.method !== method) continue;

            const params = this.matchPath(route.path, pathname);
            if (params !== null) {
                return { handler: route.handler, params };
            }
        }
        return null;
    }

    private matchPath(pattern: string, pathname: string): Record<string, string> | null {
        const patternParts = pattern.split('/');
        const pathParts = pathname.split('/');

        if (patternParts.length !== pathParts.length) return null;

        const params: Record<string, string> = {};

        for (let i = 0; i < patternParts.length; i++) {
            const patternPart = patternParts[i];
            const pathPart = pathParts[i];

            if (patternPart.startsWith(':')) {
                params[patternPart.slice(1)] = pathPart;
            } else if (patternPart !== pathPart) {
                return null;
            }
        }

        return params;
    }
}

// ============================================================================
// Server Builder
// ============================================================================

export interface ServerConfig {
    port: number;
    router: BunRouter;
    middleware?: Middleware[];
    errorHandler?: (error: Error, req: Request) => Response;
}

export type Middleware = (req: Request, next: () => Promise<Response>) => Promise<Response>;

export function createServer(config: ServerConfig) {
    const { port, router, middleware = [], errorHandler } = config;

    return Bun.serve({
        port,
        async fetch(req: Request): Promise<Response> {
            try {
                const url = new URL(req.url);
                const match = router.match(req.method, url.pathname);

                if (!match) {
                    return new Response('Not Found', { status: 404 });
                }

                // Build middleware chain
                let index = 0;
                const next = async (): Promise<Response> => {
                    if (index < middleware.length) {
                        return middleware[index++](req, next);
                    }
                    return match.handler(req, match.params);
                };

                return await next();
            } catch (error) {
                console.error('Request error:', error);
                if (errorHandler && error instanceof Error) {
                    return errorHandler(error, req);
                }
                return new Response('Internal Server Error', { status: 500 });
            }
        }
    });
}

// ============================================================================
// Common Middleware
// ============================================================================

export function cors(options: { origin?: string; methods?: string[] } = {}): Middleware {
    const origin = options.origin || '*';
    const methods = options.methods?.join(', ') || 'GET, POST, PUT, DELETE, OPTIONS';

    return async (req, next) => {
        if (req.method === 'OPTIONS') {
            return new Response(null, {
                headers: {
                    'Access-Control-Allow-Origin': origin,
                    'Access-Control-Allow-Methods': methods,
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
                }
            });
        }

        const res = await next();
        res.headers.set('Access-Control-Allow-Origin', origin);
        return res;
    };
}

export function logger(): Middleware {
    return async (req, next) => {
        const start = performance.now();
        const res = await next();
        const duration = (performance.now() - start).toFixed(2);
        console.log(`${req.method} ${new URL(req.url).pathname} - ${res.status} (${duration}ms)`);
        return res;
    };
}

export function jsonBody(): Middleware {
    return async (req, next) => {
        if (req.method !== 'GET' && req.headers.get('content-type')?.includes('application/json')) {
            try {
                (req as Request & { body: unknown }).body = await req.json();
            } catch {
                return Response.json({ error: 'Invalid JSON' }, { status: 400 });
            }
        }
        return next();
    };
}

// ============================================================================
// Response Helpers
// ============================================================================

export function json(data: unknown, status = 200): Response {
    return Response.json(data, { status });
}

export function text(data: string, status = 200): Response {
    return new Response(data, { status });
}

export function notFound(message = 'Not Found'): Response {
    return Response.json({ error: message }, { status: 404 });
}

export function badRequest(message = 'Bad Request'): Response {
    return Response.json({ error: message }, { status: 400 });
}

export function created(data: unknown): Response {
    return Response.json(data, { status: 201 });
}

export function noContent(): Response {
    return new Response(null, { status: 204 });
}

// ============================================================================
// Example Usage
// ============================================================================

export function createExampleApp() {
    const router = new BunRouter();

    router.get('/health', () => json({ status: 'ok' }));

    router.get('/users', () => json({ users: [] }));

    router.get('/users/:id', (req, params) => {
        return json({ id: params.id, name: 'Example User' });
    });

    router.post('/users', async (req) => {
        const body = await req.json();
        return created({ id: crypto.randomUUID(), ...body });
    });

    router.delete('/users/:id', () => noContent());

    return createServer({
        port: 3000,
        router,
        middleware: [logger(), cors()]
    });
}

export default { BunRouter, createServer, cors, logger, json, notFound };
