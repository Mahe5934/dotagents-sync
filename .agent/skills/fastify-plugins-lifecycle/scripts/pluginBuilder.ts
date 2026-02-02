/**
 * pluginBuilder.ts
 * Fastify plugin builder utilities
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

import { FastifyPluginAsync, FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';

// ============================================================================
// Types
// ============================================================================

export interface PluginOptions {
    name: string;
    shared?: boolean;
    dependencies?: string[];
}

export type HookType = 'onRequest' | 'preParsing' | 'preValidation' | 'preHandler' |
    'preSerialization' | 'onSend' | 'onResponse' | 'onError' | 'onClose';

export interface HookDefinition {
    type: HookType;
    handler: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
}

// ============================================================================
// Plugin Builder
// ============================================================================

export class PluginBuilder {
    private hooks: HookDefinition[] = [];
    private decorators: { name: string; value: unknown; type: 'instance' | 'request' | 'reply' }[] = [];
    private routes: { method: string; path: string; handler: unknown }[] = [];
    private closeHandler?: () => Promise<void>;
    private options: PluginOptions;

    constructor(options: PluginOptions) {
        this.options = options;
    }

    /**
     * Add a lifecycle hook
     */
    addHook(type: HookType, handler: HookDefinition['handler']): this {
        this.hooks.push({ type, handler });
        return this;
    }

    /**
     * Add instance decorator
     */
    decorateInstance<T>(name: string, value: T): this {
        this.decorators.push({ name, value, type: 'instance' });
        return this;
    }

    /**
     * Add request decorator
     */
    decorateRequest<T>(name: string, defaultValue: T): this {
        this.decorators.push({ name, value: defaultValue, type: 'request' });
        return this;
    }

    /**
     * Add reply decorator
     */
    decorateReply<T>(name: string, fn: T): this {
        this.decorators.push({ name, value: fn, type: 'reply' });
        return this;
    }

    /**
     * Add route
     */
    route(method: string, path: string, handler: unknown): this {
        this.routes.push({ method: method.toUpperCase(), path, handler });
        return this;
    }

    /**
     * Add cleanup handler
     */
    onClose(handler: () => Promise<void>): this {
        this.closeHandler = handler;
        return this;
    }

    /**
     * Build the plugin
     */
    build(): FastifyPluginAsync {
        const { hooks, decorators, routes, closeHandler, options } = this;

        const plugin: FastifyPluginAsync = async (fastify) => {
            // Register decorators
            for (const dec of decorators) {
                switch (dec.type) {
                    case 'instance':
                        fastify.decorate(dec.name, dec.value);
                        break;
                    case 'request':
                        fastify.decorateRequest(dec.name, dec.value);
                        break;
                    case 'reply':
                        fastify.decorateReply(dec.name, dec.value);
                        break;
                }
            }

            // Register hooks
            for (const hook of hooks) {
                fastify.addHook(hook.type as any, hook.handler as any);
            }

            // Register routes
            for (const route of routes) {
                (fastify as any)[route.method.toLowerCase()](route.path, route.handler);
            }

            // Register cleanup
            if (closeHandler) {
                fastify.addHook('onClose', closeHandler);
            }
        };

        // Wrap with fp if shared
        if (options.shared) {
            return fp(plugin, {
                name: options.name,
                dependencies: options.dependencies || []
            });
        }

        return plugin;
    }
}

// ============================================================================
// Common Plugins
// ============================================================================

/**
 * Request timing plugin
 */
export function createTimingPlugin(): FastifyPluginAsync {
    return new PluginBuilder({ name: 'timing', shared: true })
        .decorateRequest('startTime', 0)
        .addHook('onRequest', async (request) => {
            (request as any).startTime = Date.now();
        })
        .addHook('onResponse', async (request, reply) => {
            const duration = Date.now() - (request as any).startTime;
            request.log.info({ duration, statusCode: reply.statusCode }, 'Request completed');
        })
        .build();
}

/**
 * Request ID plugin
 */
export function createRequestIdPlugin(): FastifyPluginAsync {
    return new PluginBuilder({ name: 'request-id', shared: true })
        .decorateRequest('requestId', '')
        .addHook('onRequest', async (request, reply) => {
            const requestId = request.headers['x-request-id'] as string || crypto.randomUUID();
            (request as any).requestId = requestId;
            reply.header('x-request-id', requestId);
        })
        .build();
}

/**
 * Simple rate limiter plugin
 */
export function createRateLimiterPlugin(options: { windowMs?: number; max?: number } = {}): FastifyPluginAsync {
    const windowMs = options.windowMs || 60000;
    const max = options.max || 100;
    const requests = new Map<string, number[]>();

    return new PluginBuilder({ name: 'rate-limiter', shared: true })
        .addHook('onRequest', async (request, reply) => {
            const key = request.ip;
            const now = Date.now();

            const timestamps = requests.get(key) || [];
            const recent = timestamps.filter(t => t > now - windowMs);

            if (recent.length >= max) {
                reply.status(429).send({ error: 'Too Many Requests' });
                return;
            }

            recent.push(now);
            requests.set(key, recent);

            reply.header('x-ratelimit-limit', max);
            reply.header('x-ratelimit-remaining', max - recent.length);
        })
        .build();
}

// ============================================================================
// Plugin Registration Helper
// ============================================================================

export async function registerPlugins(
    fastify: FastifyInstance,
    plugins: { plugin: FastifyPluginAsync; options?: object }[]
): Promise<void> {
    for (const { plugin, options } of plugins) {
        await fastify.register(plugin, options);
    }
}

// ============================================================================
// Type Augmentation Template
// ============================================================================

export function generateTypeAugmentation(decorators: {
    instance?: Record<string, string>;
    request?: Record<string, string>;
    reply?: Record<string, string>;
}): string {
    const lines: string[] = ["declare module 'fastify' {"];

    if (decorators.instance && Object.keys(decorators.instance).length > 0) {
        lines.push('  interface FastifyInstance {');
        for (const [name, type] of Object.entries(decorators.instance)) {
            lines.push(`    ${name}: ${type};`);
        }
        lines.push('  }');
    }

    if (decorators.request && Object.keys(decorators.request).length > 0) {
        lines.push('  interface FastifyRequest {');
        for (const [name, type] of Object.entries(decorators.request)) {
            lines.push(`    ${name}: ${type};`);
        }
        lines.push('  }');
    }

    if (decorators.reply && Object.keys(decorators.reply).length > 0) {
        lines.push('  interface FastifyReply {');
        for (const [name, type] of Object.entries(decorators.reply)) {
            lines.push(`    ${name}: ${type};`);
        }
        lines.push('  }');
    }

    lines.push('}');
    return lines.join('\n');
}

export default { PluginBuilder, createTimingPlugin, createRequestIdPlugin, createRateLimiterPlugin };
