---
name: rest-api-design
description: Design production-grade RESTful APIs with proper resource modeling, HTTP methods, status codes, pagination, filtering, and HATEOAS. Use when building HTTP APIs, designing API contracts, implementing CRUD operations, or creating public/internal web services. Covers OpenAPI specification, request/response patterns, and REST maturity levels.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic REST patterns applicable to Express, Fastify, Hono, Next.js API routes, and any HTTP server.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: backend
  runtime: multi
  platform: multi
  tags: [rest, api, http, crud, openapi, swagger, api-design, resources, endpoints]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# REST API Design

## When to use this skill

Use this skill when designing or implementing RESTful APIs that follow industry best practices for HTTP-based web services.

**Primary Use Cases:**
- Designing new API endpoints for CRUD operations
- Creating public APIs for third-party consumption
- Building internal service-to-service APIs
- Implementing resource-oriented architectures
- Writing OpenAPI/Swagger specifications

**Trigger Keywords**: 
REST API, RESTful, HTTP API, API design, endpoints, resources, CRUD, GET, POST, PUT, PATCH, DELETE, status codes, pagination, API versioning, OpenAPI, Swagger, HATEOAS, API contract, web service

**Applicable Situations:**
- **New API Development**: Starting fresh with proper REST conventions
- **API Refactoring**: Improving existing APIs to follow REST principles
- **Public API Design**: Creating developer-friendly external APIs
- **Microservices**: Designing service-to-service communication
- **Mobile Backends**: Building APIs consumed by mobile applications
- **SPA Backends**: Creating APIs for single-page applications

**Related Skills**:
- `api-error-handling-standards` - Standardized error responses
- `rest-api-versioning` - API versioning strategies
- `api-protocol-selection` - When to choose REST vs alternatives
- `cors-configuration` - Cross-origin resource sharing
- `rate-limiting-strategies` - Protecting API endpoints

**When NOT to use**:
- Real-time bidirectional communication (use WebSockets)
- Type-safe internal APIs (consider tRPC)
- Complex nested queries (consider GraphQL)
- High-performance RPC (consider gRPC)
- File streaming without HTTP range support

---

## Prerequisites

### Required Knowledge
- HTTP protocol fundamentals (methods, headers, status codes)
- JSON data format
- URL structure and query parameters
- Basic authentication concepts

### Required Tools
- **Node.js** (version 18.0.0 or higher)
- **npm** or **pnpm** (latest stable)
- HTTP client for testing (curl, httpie, or Postman)

### Recommended Packages
```bash
# For OpenAPI specification
npm install swagger-jsdoc@^6.2.8 swagger-ui-express@^5.0.0

# For validation
npm install zod@^3.22.0 @anatine/zod-openapi@^2.2.0
```

### Environment Requirements
- Any HTTP server framework (Express, Fastify, Hono, etc.)
- Understanding of JSON serialization
- Text editor with REST/HTTP support

---

## Instructions

### Step 1: Resource Modeling

Design resources as nouns representing business entities. Resources should be collections or individual items.

```plaintext
# Resource Naming Conventions

# Collections (plural nouns)
/users              - User collection
/products           - Product collection
/orders             - Order collection

# Individual Resources (singular with ID)
/users/{userId}     - Single user
/products/{productId} - Single product

# Sub-resources (nested relationships)
/users/{userId}/orders        - Orders for a specific user
/users/{userId}/orders/{orderId} - Specific order for user

# Actions as sub-resources (when necessary)
/orders/{orderId}/cancel      - Cancel action on order
/users/{userId}/activate      - Activate user account
```

**Resource Naming Rules:**
- Use plural nouns for collections (`/users` not `/user`)
- Use lowercase with hyphens for multi-word resources (`/order-items`)
- Avoid verbs in resource names (use HTTP methods instead)
- Keep URLs shallow (max 3 levels of nesting)
- Use path parameters for resource identifiers

**Expected Result:**
```plaintext
# Good Resource Design
GET    /products                 - List all products
GET    /products/123             - Get product 123
POST   /products                 - Create new product
PUT    /products/123             - Replace product 123
PATCH  /products/123             - Update product 123 partially
DELETE /products/123             - Delete product 123

# Sub-resources
GET    /products/123/reviews     - Get reviews for product 123
POST   /products/123/reviews     - Add review to product 123
```

### Step 2: HTTP Methods and Status Codes

Map operations to appropriate HTTP methods and return correct status codes.

```javascript
// HTTP Method Mappings

// GET - Retrieve resources (safe, idempotent)
// - 200 OK: Resource found
// - 404 Not Found: Resource doesn't exist
// - 304 Not Modified: Cached response valid

// POST - Create new resources (not idempotent)
// - 201 Created: Resource created successfully
// - 400 Bad Request: Invalid input
// - 409 Conflict: Resource already exists

// PUT - Replace entire resource (idempotent)
// - 200 OK: Resource replaced, return updated
// - 201 Created: Resource created (if didn't exist)
// - 204 No Content: Resource replaced, no body

// PATCH - Partial update (not always idempotent)
// - 200 OK: Resource updated, return updated
// - 204 No Content: Resource updated, no body
// - 422 Unprocessable Entity: Valid JSON, invalid data

// DELETE - Remove resource (idempotent)
// - 200 OK: Deleted, return deleted resource
// - 204 No Content: Deleted, no body
// - 404 Not Found: Resource didn't exist

// Common Error Codes
// - 400 Bad Request: Malformed syntax
// - 401 Unauthorized: Authentication required
// - 403 Forbidden: Authenticated but not authorized
// - 404 Not Found: Resource not found
// - 405 Method Not Allowed: HTTP method not supported
// - 422 Unprocessable Entity: Validation failed
// - 429 Too Many Requests: Rate limit exceeded
// - 500 Internal Server Error: Server error
// - 503 Service Unavailable: Temporary unavailability
```

**Implementation Example:**
```javascript
// Express/Fastify agnostic patterns

// GET /products/:id
async function getProduct(id) {
  const product = await db.products.findById(id);
  
  if (!product) {
    return { status: 404, body: { error: 'Product not found' } };
  }
  
  return { status: 200, body: product };
}

// POST /products
async function createProduct(data) {
  const validation = productSchema.safeParse(data);
  
  if (!validation.success) {
    return { 
      status: 400, 
      body: { 
        error: 'Validation failed',
        details: validation.error.issues 
      } 
    };
  }
  
  const existing = await db.products.findBySku(data.sku);
  if (existing) {
    return { 
      status: 409, 
      body: { error: 'Product with this SKU already exists' } 
    };
  }
  
  const product = await db.products.create(validation.data);
  return { 
    status: 201, 
    body: product,
    headers: { 'Location': `/products/${product.id}` }
  };
}

// DELETE /products/:id
async function deleteProduct(id) {
  const product = await db.products.findById(id);
  
  if (!product) {
    return { status: 404, body: { error: 'Product not found' } };
  }
  
  await db.products.delete(id);
  return { status: 204 };
}
```

### Step 3: Request and Response Formats

Standardize request/response structures for consistency.

```typescript
// Standard Response Envelope (Optional but recommended)

// Success Response
interface SuccessResponse<T> {
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    links?: {
      self: string;
      first?: string;
      prev?: string;
      next?: string;
      last?: string;
    };
  };
}

// Error Response
interface ErrorResponse {
  error: {
    code: string;           // Machine-readable error code
    message: string;        // Human-readable message
    details?: Array<{       // Validation errors
      field: string;
      message: string;
      code: string;
    }>;
    requestId?: string;     // For debugging
    documentation?: string; // Link to docs
  };
}
```

**Practical Implementation:**
```javascript
// Response helpers
const createSuccessResponse = (data, meta = null) => ({
  data,
  ...(meta && { meta })
});

const createErrorResponse = (code, message, details = null) => ({
  error: {
    code,
    message,
    ...(details && { details }),
    requestId: generateRequestId()
  }
});

// Usage in route handler
app.get('/products', async (req, res) => {
  const { page = 1, limit = 20, category } = req.query;
  
  const { products, total } = await db.products.findAll({
    page: Number(page),
    limit: Math.min(Number(limit), 100), // Cap at 100
    category
  });
  
  res.json(createSuccessResponse(products, {
    page: Number(page),
    limit: Number(limit),
    total,
    links: {
      self: `/products?page=${page}&limit=${limit}`,
      first: `/products?page=1&limit=${limit}`,
      last: `/products?page=${Math.ceil(total / limit)}&limit=${limit}`,
      ...(page > 1 && { prev: `/products?page=${page - 1}&limit=${limit}` }),
      ...(page * limit < total && { next: `/products?page=${Number(page) + 1}&limit=${limit}` })
    }
  }));
});
```

### Step 4: Pagination, Filtering, and Sorting

Implement consistent query patterns for list endpoints.

```javascript
// Query Parameter Conventions

// Pagination
// Option 1: Offset-based (simple, but has issues with large datasets)
GET /products?page=2&limit=20

// Option 2: Cursor-based (better for large datasets)
GET /products?cursor=eyJpZCI6MTIzfQ&limit=20

// Filtering
GET /products?category=electronics&minPrice=100&maxPrice=500
GET /products?status=active,pending   // Multiple values
GET /products?createdAfter=2024-01-01

// Sorting
GET /products?sort=price              // Ascending
GET /products?sort=-price             // Descending (prefix with -)
GET /products?sort=-createdAt,name    // Multiple fields

// Field Selection (sparse fieldsets)
GET /products?fields=id,name,price

// Combined
GET /products?category=electronics&sort=-price&page=1&limit=10&fields=id,name,price
```

**Implementation:**
```javascript
// Pagination and filtering implementation
async function listProducts(queryParams) {
  const {
    page = 1,
    limit = 20,
    sort = '-createdAt',
    category,
    minPrice,
    maxPrice,
    status,
    fields
  } = queryParams;
  
  // Build query
  const query = {};
  
  if (category) query.category = category;
  if (status) query.status = { $in: status.split(',') };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  
  // Parse sort
  const sortFields = sort.split(',').reduce((acc, field) => {
    const direction = field.startsWith('-') ? -1 : 1;
    const fieldName = field.replace(/^-/, '');
    acc[fieldName] = direction;
    return acc;
  }, {});
  
  // Parse fields
  const projection = fields 
    ? fields.split(',').reduce((acc, f) => ({ ...acc, [f]: 1 }), {})
    : null;
  
  // Execute query
  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    db.products
      .find(query)
      .sort(sortFields)
      .skip(skip)
      .limit(Number(limit))
      .project(projection),
    db.products.countDocuments(query)
  ]);
  
  return {
    products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  };
}
```

### Step 5: OpenAPI Specification

Document your API with OpenAPI (Swagger) specification.

```yaml
# openapi.yaml
openapi: 3.1.0
info:
  title: Product API
  description: RESTful API for product management
  version: 1.0.0
  contact:
    name: API Support
    email: api-support@example.com

servers:
  - url: https://api.example.com/v1
    description: Production
  - url: https://api-staging.example.com/v1
    description: Staging

paths:
  /products:
    get:
      summary: List products
      description: Retrieve a paginated list of products with optional filtering
      operationId: listProducts
      tags:
        - Products
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            minimum: 1
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            minimum: 1
            maximum: 100
            default: 20
        - name: category
          in: query
          schema:
            type: string
        - name: sort
          in: query
          schema:
            type: string
            default: -createdAt
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Product'
                  meta:
                    $ref: '#/components/schemas/PaginationMeta'
    
    post:
      summary: Create product
      description: Create a new product
      operationId: createProduct
      tags:
        - Products
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateProductInput'
      responses:
        '201':
          description: Product created
          headers:
            Location:
              schema:
                type: string
              description: URL of created resource
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Product'
        '400':
          $ref: '#/components/responses/BadRequest'
        '409':
          $ref: '#/components/responses/Conflict'

  /products/{productId}:
    get:
      summary: Get product
      operationId: getProduct
      tags:
        - Products
      parameters:
        - $ref: '#/components/parameters/ProductId'
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Product'
        '404':
          $ref: '#/components/responses/NotFound'

components:
  schemas:
    Product:
      type: object
      properties:
        id:
          type: string
          format: uuid
        name:
          type: string
        price:
          type: number
          format: decimal
        category:
          type: string
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time
      required:
        - id
        - name
        - price
    
    CreateProductInput:
      type: object
      properties:
        name:
          type: string
          minLength: 1
          maxLength: 255
        price:
          type: number
          minimum: 0
        category:
          type: string
      required:
        - name
        - price
    
    PaginationMeta:
      type: object
      properties:
        page:
          type: integer
        limit:
          type: integer
        total:
          type: integer
        links:
          type: object
          properties:
            self:
              type: string
            first:
              type: string
            prev:
              type: string
            next:
              type: string
            last:
              type: string
    
    Error:
      type: object
      properties:
        error:
          type: object
          properties:
            code:
              type: string
            message:
              type: string
            details:
              type: array
              items:
                type: object
            requestId:
              type: string
  
  parameters:
    ProductId:
      name: productId
      in: path
      required: true
      schema:
        type: string
        format: uuid
  
  responses:
    BadRequest:
      description: Bad request
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
    NotFound:
      description: Resource not found
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
    Conflict:
      description: Resource conflict
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'

  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

security:
  - bearerAuth: []
```

---

## Examples

### Example 1: Complete CRUD Implementation

**Scenario**: Build a complete product API with all CRUD operations.

```javascript
// products.routes.js
import { z } from 'zod';

// Validation schemas
const createProductSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  price: z.number().positive(),
  category: z.string(),
  sku: z.string().regex(/^[A-Z]{2}-\d{6}$/)
});

const updateProductSchema = createProductSchema.partial();

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.string().default('-createdAt'),
  category: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional()
});

// Route handlers (framework-agnostic)
export const productHandlers = {
  // GET /products
  async list(query) {
    const params = querySchema.parse(query);
    const { products, total } = await productService.findAll(params);
    
    return {
      status: 200,
      body: {
        data: products,
        meta: {
          page: params.page,
          limit: params.limit,
          total,
          pages: Math.ceil(total / params.limit)
        }
      }
    };
  },
  
  // GET /products/:id
  async get(id) {
    const product = await productService.findById(id);
    
    if (!product) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'Product not found' } }
      };
    }
    
    return { status: 200, body: { data: product } };
  },
  
  // POST /products
  async create(data) {
    const validation = createProductSchema.safeParse(data);
    
    if (!validation.success) {
      return {
        status: 400,
        body: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: validation.error.issues.map(i => ({
              field: i.path.join('.'),
              message: i.message,
              code: i.code
            }))
          }
        }
      };
    }
    
    const existing = await productService.findBySku(validation.data.sku);
    if (existing) {
      return {
        status: 409,
        body: { error: { code: 'CONFLICT', message: 'SKU already exists' } }
      };
    }
    
    const product = await productService.create(validation.data);
    
    return {
      status: 201,
      headers: { Location: `/products/${product.id}` },
      body: { data: product }
    };
  },
  
  // PUT /products/:id
  async replace(id, data) {
    const validation = createProductSchema.safeParse(data);
    
    if (!validation.success) {
      return {
        status: 400,
        body: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: validation.error.issues
          }
        }
      };
    }
    
    const product = await productService.replace(id, validation.data);
    
    if (!product) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'Product not found' } }
      };
    }
    
    return { status: 200, body: { data: product } };
  },
  
  // PATCH /products/:id
  async update(id, data) {
    const validation = updateProductSchema.safeParse(data);
    
    if (!validation.success) {
      return {
        status: 400,
        body: { error: { code: 'VALIDATION_ERROR', message: 'Invalid input' } }
      };
    }
    
    const product = await productService.update(id, validation.data);
    
    if (!product) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'Product not found' } }
      };
    }
    
    return { status: 200, body: { data: product } };
  },
  
  // DELETE /products/:id
  async delete(id) {
    const deleted = await productService.delete(id);
    
    if (!deleted) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'Product not found' } }
      };
    }
    
    return { status: 204 };
  }
};
```

**Expected Responses:**
```bash
# List products
curl -X GET "http://localhost:3000/products?page=1&limit=10&category=electronics"
# 200 OK with paginated products

# Create product
curl -X POST "http://localhost:3000/products" \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":999.99,"category":"electronics","sku":"EL-001234"}'
# 201 Created with Location header

# Get product
curl -X GET "http://localhost:3000/products/uuid-here"
# 200 OK with product data

# Update product
curl -X PATCH "http://localhost:3000/products/uuid-here" \
  -H "Content-Type: application/json" \
  -d '{"price":899.99}'
# 200 OK with updated product

# Delete product
curl -X DELETE "http://localhost:3000/products/uuid-here"
# 204 No Content
```

### Example 2: Nested Resources

**Scenario**: Implement user orders as nested resources.

```javascript
// Nested resource pattern: /users/:userId/orders

export const orderHandlers = {
  // GET /users/:userId/orders
  async listUserOrders(userId, query) {
    // Verify user exists
    const user = await userService.findById(userId);
    if (!user) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'User not found' } }
      };
    }
    
    const { page = 1, limit = 20, status } = query;
    const { orders, total } = await orderService.findByUserId(userId, {
      page,
      limit,
      status
    });
    
    return {
      status: 200,
      body: {
        data: orders,
        meta: {
          page,
          limit,
          total,
          links: {
            self: `/users/${userId}/orders?page=${page}`,
            user: `/users/${userId}`
          }
        }
      }
    };
  },
  
  // POST /users/:userId/orders
  async createUserOrder(userId, data) {
    const user = await userService.findById(userId);
    if (!user) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'User not found' } }
      };
    }
    
    const order = await orderService.create({
      ...data,
      userId
    });
    
    return {
      status: 201,
      headers: { Location: `/users/${userId}/orders/${order.id}` },
      body: { data: order }
    };
  },
  
  // GET /users/:userId/orders/:orderId
  async getUserOrder(userId, orderId) {
    const order = await orderService.findByIdAndUser(orderId, userId);
    
    if (!order) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'Order not found' } }
      };
    }
    
    return { status: 200, body: { data: order } };
  },
  
  // POST /users/:userId/orders/:orderId/cancel
  async cancelUserOrder(userId, orderId) {
    const order = await orderService.findByIdAndUser(orderId, userId);
    
    if (!order) {
      return {
        status: 404,
        body: { error: { code: 'NOT_FOUND', message: 'Order not found' } }
      };
    }
    
    if (order.status === 'shipped' || order.status === 'delivered') {
      return {
        status: 422,
        body: { 
          error: { 
            code: 'INVALID_STATE', 
            message: 'Cannot cancel shipped or delivered orders' 
          } 
        }
      };
    }
    
    const cancelledOrder = await orderService.cancel(orderId);
    
    return { status: 200, body: { data: cancelledOrder } };
  }
};
```

---

## Edge Cases

### Case 1: Empty Collections

**Scenario**: GET request to empty collection

**Handling:**
```javascript
// Return 200 with empty array, NOT 404
async function listProducts(query) {
  const { products, total } = await productService.findAll(query);
  
  // Even if empty, return 200 with empty array
  return {
    status: 200,
    body: {
      data: products, // [] - empty array
      meta: {
        page: query.page,
        limit: query.limit,
        total: 0,
        pages: 0
      }
    }
  };
}
```

**Prevention**: Document that empty collections return 200, not 404.

### Case 2: Concurrent Modifications

**Scenario**: Two clients update the same resource simultaneously.

**Handling with ETags:**
```javascript
async function updateProduct(id, data, ifMatch) {
  const product = await productService.findById(id);
  
  if (!product) {
    return { status: 404, body: { error: 'Not found' } };
  }
  
  // Check ETag for concurrent modification
  const currentETag = generateETag(product);
  
  if (ifMatch && ifMatch !== currentETag) {
    return {
      status: 412, // Precondition Failed
      body: { 
        error: { 
          code: 'PRECONDITION_FAILED',
          message: 'Resource has been modified by another request'
        }
      }
    };
  }
  
  const updated = await productService.update(id, data);
  const newETag = generateETag(updated);
  
  return {
    status: 200,
    headers: { ETag: newETag },
    body: { data: updated }
  };
}

function generateETag(resource) {
  const content = JSON.stringify(resource);
  return `"${crypto.createHash('md5').update(content).digest('hex')}"`;
}
```

### Case 3: Invalid Query Parameters

**Scenario**: Client sends invalid pagination or filter values.

**Handling:**
```javascript
const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1).catch(1),
  limit: z.coerce.number().int().min(1).max(100).default(20).catch(20),
  sort: z.string().regex(/^-?[a-zA-Z]+$/).default('-createdAt').catch('-createdAt')
});

async function listProducts(rawQuery) {
  // Parse with defaults for invalid values
  const query = querySchema.parse(rawQuery);
  
  // Proceed with safe values
  return productService.findAll(query);
}
```

---

## Troubleshooting

### Issue: 405 Method Not Allowed

**Symptom**: Client receives 405 error when calling endpoint.

**Causes:**
1. HTTP method not implemented for resource
2. Route path mismatch
3. Missing route handler

**Solution:**
```javascript
// Ensure all methods are defined for resource
app.route('/products')
  .get(listProducts)
  .post(createProduct);

app.route('/products/:id')
  .get(getProduct)
  .put(replaceProduct)
  .patch(updateProduct)
  .delete(deleteProduct);

// Return 405 with Allow header for undefined methods
app.all('/products/:id', (req, res) => {
  res.set('Allow', 'GET, PUT, PATCH, DELETE');
  res.status(405).json({
    error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' }
  });
});
```

### Issue: Inconsistent Response Format

**Symptom**: Different endpoints return different response structures.

**Solution:**
```javascript
// Middleware to ensure consistent response format
function responseFormatter(req, res, next) {
  const originalJson = res.json.bind(res);
  
  res.json = (data) => {
    // Ensure all responses have consistent structure
    if (res.statusCode >= 400) {
      return originalJson({
        error: data.error || {
          code: 'ERROR',
          message: data.message || 'An error occurred'
        }
      });
    }
    
    return originalJson({
      data: data.data || data,
      meta: data.meta || undefined
    });
  };
  
  next();
}

app.use(responseFormatter);
```

### Issue: N+1 Query Problem with Nested Resources

**Symptom**: Slow response times when including related resources.

**Solution:**
```javascript
// Use eager loading/joins instead of lazy loading
async function listOrdersWithProducts(query) {
  // Bad: N+1 queries
  const orders = await orderService.findAll(query);
  for (const order of orders) {
    order.products = await productService.findByOrderId(order.id);
  }
  
  // Good: Single query with join
  const ordersWithProducts = await db.orders
    .findAll({
      ...query,
      include: [{ model: Product, as: 'products' }]
    });
  
  return ordersWithProducts;
}
```

---

## Best Practices

### 1. Use Consistent Naming Conventions

**Why**: Predictable API reduces cognitive load for consumers.

**Implementation:**
```javascript
// Good: Consistent plural nouns, lowercase, hyphens
/users
/order-items
/product-categories

// Bad: Inconsistent
/user          // Singular
/OrderItems    // CamelCase
/product_categories  // Underscores
```

### 2. Always Return Appropriate Status Codes

**Why**: Status codes convey success/failure without parsing body.

**Implementation:**
```javascript
// Create operation
if (created) {
  return res.status(201).location(`/products/${product.id}`).json({ data: product });
}

// Delete operation
return res.status(204).send();

// Validation error
return res.status(400).json({ error: { code: 'VALIDATION_ERROR' } });

// Authentication required
return res.status(401).json({ error: { code: 'UNAUTHORIZED' } });

// Permission denied
return res.status(403).json({ error: { code: 'FORBIDDEN' } });
```

### 3. Implement Rate Limiting

**Why**: Protect API from abuse and ensure fair usage.

**Implementation:**
```javascript
import rateLimit from 'express-rate-limit';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests, please try again later'
    }
  }
});

app.use('/api/', apiLimiter);
```

### 4. Version Your API

**Why**: Allow API evolution without breaking existing clients.

**Implementation:**
```javascript
// URL versioning (most common)
app.use('/v1/products', productsV1Router);
app.use('/v2/products', productsV2Router);

// Header versioning
app.use('/products', (req, res, next) => {
  const version = req.headers['api-version'] || 'v1';
  req.apiVersion = version;
  next();
});
```

---

## Success Criteria

**Functional Requirements:**
- [ ] All CRUD operations return correct status codes
- [ ] Pagination works correctly with page and limit parameters
- [ ] Filtering and sorting query parameters function properly
- [ ] Nested resources maintain proper parent-child relationships
- [ ] Error responses follow consistent format

**Non-Functional Requirements:**
- [ ] Response times under 200ms for list operations (uncached)
- [ ] API handles 100+ concurrent requests
- [ ] OpenAPI specification validates without errors

**Code Quality:**
- [ ] All endpoints have schema validation
- [ ] Response format is consistent across all endpoints
- [ ] Error handling covers all edge cases

**Validation Commands:**
```bash
# Test CRUD operations
curl -X GET http://localhost:3000/products
curl -X POST http://localhost:3000/products -d '{"name":"Test"}'
curl -X GET http://localhost:3000/products/1
curl -X PATCH http://localhost:3000/products/1 -d '{"name":"Updated"}'
curl -X DELETE http://localhost:3000/products/1

# Validate OpenAPI spec
npx @redocly/cli lint openapi.yaml
```

---

## References

### Official Documentation
- [HTTP Semantics (RFC 9110)](https://www.rfc-editor.org/rfc/rfc9110)
- [OpenAPI Specification 3.1.0](https://spec.openapis.org/oas/v3.1.0)
- [JSON API Specification](https://jsonapi.org/format/)

### Best Practices Guides
- [Microsoft REST API Guidelines](https://github.com/microsoft/api-guidelines)
- [Google API Design Guide](https://cloud.google.com/apis/design)
- [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/)

### Related Skills
- [rest-api-versioning](../rest-api-versioning/SKILL.md)
- [api-error-handling-standards](../api-error-handling-standards/SKILL.md)
- [api-protocol-selection](../api-protocol-selection/SKILL.md)
