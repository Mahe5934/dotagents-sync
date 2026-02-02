/**
 * fastifyApiTemplate.ts
 * Template generator for Fastify API projects
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface ApiConfig {
    name: string;
    version: string;
    port: number;
    resources: ResourceConfig[];
    middleware: string[];
}

export interface ResourceConfig {
    name: string;
    fields: FieldConfig[];
    operations: ('list' | 'get' | 'create' | 'update' | 'delete')[];
}

export interface FieldConfig {
    name: string;
    type: 'string' | 'number' | 'boolean' | 'date' | 'uuid';
    required: boolean;
    validation?: {
        min?: number;
        max?: number;
        pattern?: string;
        format?: 'email' | 'uri' | 'uuid' | 'date-time';
    };
}

// ============================================================================
// Schema Generator
// ============================================================================

export function generateTypeBoxSchema(resource: ResourceConfig): string {
    const fields = resource.fields.map(field => {
        let type = getTypeBoxType(field);
        if (!field.required) {
            type = `Type.Optional(${type})`;
        }
        return `  ${field.name}: ${type}`;
    }).join(',\n');

    const createFields = resource.fields
        .filter(f => f.name !== 'id' && f.name !== 'createdAt' && f.name !== 'updatedAt')
        .map(field => {
            let type = getTypeBoxType(field);
            if (!field.required) {
                type = `Type.Optional(${type})`;
            }
            return `  ${field.name}: ${type}`;
        }).join(',\n');

    return `import { Type, Static } from '@sinclair/typebox';

export const ${capitalize(resource.name)}Schema = Type.Object({
${fields}
});

export const Create${capitalize(resource.name)}Schema = Type.Object({
${createFields}
});

export const Update${capitalize(resource.name)}Schema = Type.Partial(
  Type.Omit(${capitalize(resource.name)}Schema, ['id', 'createdAt', 'updatedAt'])
);

export const ${capitalize(resource.name)}ParamsSchema = Type.Object({
  id: Type.String({ format: 'uuid' })
});

export const ${capitalize(resource.name)}QuerySchema = Type.Object({
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 })),
  offset: Type.Optional(Type.Integer({ minimum: 0, default: 0 })),
  search: Type.Optional(Type.String())
});

export type ${capitalize(resource.name)} = Static<typeof ${capitalize(resource.name)}Schema>;
export type Create${capitalize(resource.name)} = Static<typeof Create${capitalize(resource.name)}Schema>;
export type Update${capitalize(resource.name)} = Static<typeof Update${capitalize(resource.name)}Schema>;
`;
}

function getTypeBoxType(field: FieldConfig): string {
    const validation = field.validation || {};
    const opts: string[] = [];

    switch (field.type) {
        case 'string':
            if (validation.format) opts.push(`format: '${validation.format}'`);
            if (validation.min) opts.push(`minLength: ${validation.min}`);
            if (validation.max) opts.push(`maxLength: ${validation.max}`);
            if (validation.pattern) opts.push(`pattern: '${validation.pattern}'`);
            return opts.length > 0 ? `Type.String({ ${opts.join(', ')} })` : 'Type.String()';

        case 'number':
            if (validation.min !== undefined) opts.push(`minimum: ${validation.min}`);
            if (validation.max !== undefined) opts.push(`maximum: ${validation.max}`);
            return opts.length > 0 ? `Type.Number({ ${opts.join(', ')} })` : 'Type.Number()';

        case 'boolean':
            return 'Type.Boolean()';

        case 'date':
            return "Type.String({ format: 'date-time' })";

        case 'uuid':
            return "Type.String({ format: 'uuid' })";

        default:
            return 'Type.String()';
    }
}

// ============================================================================
// Route Generator
// ============================================================================

export function generateRoutes(resource: ResourceConfig): string {
    const name = resource.name;
    const Name = capitalize(name);
    const ops = resource.operations;

    const routes: string[] = [];

    if (ops.includes('list')) {
        routes.push(`
  // GET /${name}
  fastify.get('/', {
    schema: {
      querystring: ${Name}QuerySchema,
      response: {
        200: Type.Object({
          data: Type.Array(${Name}Schema),
          total: Type.Integer()
        })
      }
    }
  }, async (request) => {
    const { limit, offset, search } = request.query;
    // TODO: Implement list logic
    return { data: [], total: 0 };
  });`);
    }

    if (ops.includes('get')) {
        routes.push(`
  // GET /${name}/:id
  fastify.get('/:id', {
    schema: {
      params: ${Name}ParamsSchema,
      response: {
        200: ${Name}Schema,
        404: Type.Object({ message: Type.String() })
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    // TODO: Implement get logic
    return reply.notFound('${Name} not found');
  });`);
    }

    if (ops.includes('create')) {
        routes.push(`
  // POST /${name}
  fastify.post('/', {
    schema: {
      body: Create${Name}Schema,
      response: {
        201: ${Name}Schema
      }
    }
  }, async (request, reply) => {
    const data = request.body;
    // TODO: Implement create logic
    reply.status(201);
    return { id: 'new-uuid', ...data, createdAt: new Date().toISOString() };
  });`);
    }

    if (ops.includes('update')) {
        routes.push(`
  // PATCH /${name}/:id
  fastify.patch('/:id', {
    schema: {
      params: ${Name}ParamsSchema,
      body: Update${Name}Schema,
      response: {
        200: ${Name}Schema,
        404: Type.Object({ message: Type.String() })
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    const updates = request.body;
    // TODO: Implement update logic
    return reply.notFound('${Name} not found');
  });`);
    }

    if (ops.includes('delete')) {
        routes.push(`
  // DELETE /${name}/:id
  fastify.delete('/:id', {
    schema: {
      params: ${Name}ParamsSchema,
      response: {
        204: Type.Null()
      }
    }
  }, async (request, reply) => {
    const { id } = request.params;
    // TODO: Implement delete logic
    reply.status(204);
  });`);
    }

    return `import { FastifyPluginAsync } from 'fastify';
import { Type } from '@sinclair/typebox';
import {
  ${Name}Schema,
  Create${Name}Schema,
  Update${Name}Schema,
  ${Name}ParamsSchema,
  ${Name}QuerySchema
} from '../../schemas/${name}.schema.js';

const ${name}Routes: FastifyPluginAsync = async (fastify) => {
${routes.join('\n')}
};

export default ${name}Routes;
`;
}

// ============================================================================
// App Generator
// ============================================================================

export function generateApp(config: ApiConfig): string {
    const imports = config.resources.map(r =>
        `import ${r.name}Routes from './routes/${r.name}/index.js';`
    ).join('\n');

    const registers = config.resources.map(r =>
        `  app.register(${r.name}Routes, { prefix: '/api/v1/${r.name}' });`
    ).join('\n');

    return `import Fastify from 'fastify';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
${imports}

export function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info'
    }
  }).withTypeProvider<TypeBoxTypeProvider>();

  // Health check
  app.get('/health', async () => ({ status: 'ok' }));

  // API routes
${registers}

  // Error handler
  app.setErrorHandler((error, request, reply) => {
    if (error.validation) {
      reply.status(400).send({
        error: 'Validation Error',
        message: error.message,
        details: error.validation
      });
      return;
    }
    
    request.log.error(error);
    reply.status(error.statusCode || 500).send({
      error: error.name,
      message: error.message
    });
  });

  return app;
}

// Server entry
const app = buildApp();
const port = parseInt(process.env.PORT || '${config.port}', 10);

app.listen({ port, host: '0.0.0.0' }).then(() => {
  console.log(\`Server running on port \${port}\`);
});
`;
}

// ============================================================================
// Helpers
// ============================================================================

function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ============================================================================
// Example Usage
// ============================================================================

export const EXAMPLE_CONFIG: ApiConfig = {
    name: 'my-api',
    version: '1.0.0',
    port: 3000,
    resources: [
        {
            name: 'users',
            fields: [
                { name: 'id', type: 'uuid', required: true },
                { name: 'email', type: 'string', required: true, validation: { format: 'email' } },
                { name: 'name', type: 'string', required: true, validation: { min: 1, max: 100 } },
                { name: 'createdAt', type: 'date', required: true }
            ],
            operations: ['list', 'get', 'create', 'update', 'delete']
        },
        {
            name: 'products',
            fields: [
                { name: 'id', type: 'uuid', required: true },
                { name: 'name', type: 'string', required: true },
                { name: 'price', type: 'number', required: true, validation: { min: 0 } },
                { name: 'stock', type: 'number', required: false, validation: { min: 0 } }
            ],
            operations: ['list', 'get', 'create', 'update']
        }
    ],
    middleware: ['cors', 'helmet', 'rateLimit']
};

export default { generateTypeBoxSchema, generateRoutes, generateApp };
