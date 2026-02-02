---
name: api-error-handling-standards
description: Standardized API error handling patterns for consistent error responses. Covers error codes, message formatting, and error propagation. Use when implementing consistent error handling across API endpoints.
license: Apache-2.0
compatibility: Designed for Claude Code. Framework-agnostic error handling patterns.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: multi
  category: backend
  runtime: multi
  platform: multi
  tags: [api, error-handling, errors, http-status, error-codes]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# API Error Handling Standards

## When to use this skill

Use this skill when implementing consistent error handling across API endpoints.

**Primary Use Cases:**
- Standardizing error response formats
- Mapping errors to HTTP status codes
- Creating custom error classes
- Logging and monitoring errors

**Trigger Keywords**: 
API errors, error handling, HTTP status, error codes, error response, validation error

---

## Instructions

### Step 1: Standard Error Response Format

```typescript
// types/error.ts
interface ApiError {
  error: {
    code: string;           // Machine-readable error code
    message: string;        // Human-readable message
    details?: ErrorDetail[];// Validation errors
    requestId?: string;     // For debugging/support
    documentation?: string; // Link to docs
  };
}

interface ErrorDetail {
  field: string;
  message: string;
  code: string;
}
```

### Step 2: Create Error Classes

```typescript
// errors/ApiError.ts
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: ErrorDetail[]
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends ApiError {
  constructor(details: ErrorDetail[]) {
    super(400, 'VALIDATION_ERROR', 'Validation failed', details);
  }
}

export class NotFoundError extends ApiError {
  constructor(resource: string) {
    super(404, 'NOT_FOUND', `${resource} not found`);
  }
}

export class UnauthorizedError extends ApiError {
  constructor() {
    super(401, 'UNAUTHORIZED', 'Authentication required');
  }
}

export class ForbiddenError extends ApiError {
  constructor() {
    super(403, 'FORBIDDEN', 'Insufficient permissions');
  }
}
```

### Step 3: Error Handler Middleware

```typescript
// middleware/errorHandler.ts
function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  const requestId = req.headers['x-request-id'] || generateId();
  
  // Log error
  logger.error({ err, requestId, path: req.path });
  
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
        requestId
      }
    });
  }
  
  // Unknown error - don't leak details
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      requestId
    }
  });
}
```

### Step 4: Status Code Mapping

```typescript
const ERROR_STATUS_CODES = {
  VALIDATION_ERROR: 400,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const;
```

---

## Examples

### Example 1: Validation Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email format", "code": "INVALID_FORMAT" },
      { "field": "password", "message": "Must be at least 8 characters", "code": "TOO_SHORT" }
    ],
    "requestId": "req_abc123"
  }
}
```

### Example 2: Usage in Route

```typescript
app.get('/users/:id', async (req, res, next) => {
  try {
    const user = await db.users.findById(req.params.id);
    if (!user) throw new NotFoundError('User');
    res.json({ data: user });
  } catch (err) {
    next(err); // Pass to error handler
  }
});
```

---

## Success Criteria

- [ ] All errors use consistent format
- [ ] Status codes map correctly to error types
- [ ] Errors are logged with request context
- [ ] Internal errors don't leak details

---

## References

- [RFC 7807 - Problem Details](https://www.rfc-editor.org/rfc/rfc7807)
- [rest-api-design](../rest-api-design/SKILL.md)
