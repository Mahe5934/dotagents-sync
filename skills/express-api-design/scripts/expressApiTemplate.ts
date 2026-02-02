/**
 * expressApiTemplate.ts
 * Template generator for Express API projects
 * 
 * Created: 2026-02-02
 * Last Modified: 2026-02-02
 */

// ============================================================================
// Types
// ============================================================================

export interface ResourceConfig {
    name: string;
    pluralName?: string;
    fields: string[];
}

// ============================================================================
// Controller Generator
// ============================================================================

export function generateController(resource: ResourceConfig): string {
    const Name = capitalize(resource.name);
    const name = resource.name.toLowerCase();

    return `/**
 * ${name}.controller.ts
 * Controller for ${name} resource
 * 
 * Created: ${new Date().toISOString().split('T')[0]}
 */

import { Request, Response } from 'express';
import { ${Name}Service } from '../services/${name}.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const service = new ${Name}Service();

export const ${name}Controller = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { limit = 10, offset = 0, search } = req.query;
    const result = await service.findAll({
      limit: Number(limit),
      offset: Number(offset),
      search: search as string | undefined
    });
    res.json(result);
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const item = await service.findById(req.params.id);
    if (!item) {
      res.status(404).json({ message: '${Name} not found' });
      return;
    }
    res.json(item);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await service.create(req.body);
    res.status(201).json(item);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const item = await service.update(req.params.id, req.body);
    if (!item) {
      res.status(404).json({ message: '${Name} not found' });
      return;
    }
    res.json(item);
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    const deleted = await service.delete(req.params.id);
    if (!deleted) {
      res.status(404).json({ message: '${Name} not found' });
      return;
    }
    res.status(204).send();
  })
};

export default ${name}Controller;
`;
}

// ============================================================================
// Routes Generator
// ============================================================================

export function generateRoutes(resource: ResourceConfig): string {
    const name = resource.name.toLowerCase();
    const plural = resource.pluralName || `${name}s`;

    return `/**
 * ${plural}.routes.ts
 * Routes for ${name} resource
 * 
 * Created: ${new Date().toISOString().split('T')[0]}
 */

import { Router } from 'express';
import { ${name}Controller } from '../controllers/${name}.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { create${capitalize(name)}Schema, update${capitalize(name)}Schema } from '../schemas/${name}.schema.js';

const router = Router();

// GET /${plural}
router.get('/', ${name}Controller.list);

// GET /${plural}/:id
router.get('/:id', ${name}Controller.get);

// POST /${plural}
router.post('/', validateRequest(create${capitalize(name)}Schema), ${name}Controller.create);

// PATCH /${plural}/:id
router.patch('/:id', validateRequest(update${capitalize(name)}Schema), ${name}Controller.update);

// DELETE /${plural}/:id
router.delete('/:id', ${name}Controller.delete);

export default router;
`;
}

// ============================================================================
// Service Generator
// ============================================================================

export function generateService(resource: ResourceConfig): string {
    const Name = capitalize(resource.name);
    const name = resource.name.toLowerCase();

    return `/**
 * ${name}.service.ts
 * Service layer for ${name} resource
 * 
 * Created: ${new Date().toISOString().split('T')[0]}
 */

export interface ${Name} {
  id: string;
${resource.fields.map(f => `  ${f}: string;`).join('\n')}
  createdAt: Date;
  updatedAt: Date;
}

export interface Find${Name}Options {
  limit: number;
  offset: number;
  search?: string;
}

export class ${Name}Service {
  // TODO: Replace with actual database implementation
  private items: Map<string, ${Name}> = new Map();

  async findAll(options: Find${Name}Options): Promise<{
    data: ${Name}[];
    total: number;
  }> {
    let items = Array.from(this.items.values());
    
    if (options.search) {
      const search = options.search.toLowerCase();
      items = items.filter(item => 
        Object.values(item).some(v => 
          String(v).toLowerCase().includes(search)
        )
      );
    }

    const total = items.length;
    const data = items.slice(options.offset, options.offset + options.limit);

    return { data, total };
  }

  async findById(id: string): Promise<${Name} | null> {
    return this.items.get(id) || null;
  }

  async create(data: Omit<${Name}, 'id' | 'createdAt' | 'updatedAt'>): Promise<${Name}> {
    const id = crypto.randomUUID();
    const now = new Date();
    const item: ${Name} = {
      id,
      ...data,
      createdAt: now,
      updatedAt: now
    };
    this.items.set(id, item);
    return item;
  }

  async update(id: string, data: Partial<${Name}>): Promise<${Name} | null> {
    const existing = this.items.get(id);
    if (!existing) return null;

    const updated: ${Name} = {
      ...existing,
      ...data,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date()
    };
    this.items.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.items.delete(id);
  }
}

export default ${Name}Service;
`;
}

// ============================================================================
// App Generator
// ============================================================================

export function generateApp(resources: ResourceConfig[]): string {
    const imports = resources.map(r => {
        const plural = r.pluralName || `${r.name.toLowerCase()}s`;
        return `import ${r.name.toLowerCase()}Router from './routes/${plural}.routes.js';`;
    }).join('\n');

    const routes = resources.map(r => {
        const plural = r.pluralName || `${r.name.toLowerCase()}s`;
        return `  app.use('/api/v1/${plural}', ${r.name.toLowerCase()}Router);`;
    }).join('\n');

    return `/**
 * app.ts
 * Express application setup
 * 
 * Created: ${new Date().toISOString().split('T')[0]}
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
${imports}

export function createApp(): Application {
  const app = express();

  // Security
  app.use(helmet());
  app.use(cors());

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Routes
${routes}

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
  });

  // Error handler
  app.use((err: Error & { statusCode?: number }, req: Request, res: Response, next: NextFunction) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      error: err.message || 'Internal Server Error'
    });
  });

  return app;
}

// Server entry
if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const app = createApp();
  const port = parseInt(process.env.PORT || '3000', 10);
  
  app.listen(port, () => {
    console.log(\`Server running on http://localhost:\${port}\`);
  });
}

export default createApp;
`;
}

// ============================================================================
// Async Handler Utility
// ============================================================================

export function generateAsyncHandler(): string {
    return `/**
 * asyncHandler.ts
 * Utility for handling async errors in Express
 * 
 * Created: ${new Date().toISOString().split('T')[0]}
 */

import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

export function asyncHandler(fn: AsyncRequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export default asyncHandler;
`;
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

export const EXAMPLE_RESOURCES: ResourceConfig[] = [
    { name: 'User', fields: ['email', 'name', 'role'] },
    { name: 'Product', fields: ['name', 'price', 'description'] }
];

export default { generateController, generateRoutes, generateService, generateApp };
