# OUTPUT FORMAT GUIDE - Agent Skills Open Standard

**Version:** 1.0.0  
**Last Updated:** 2025  
**Standard:** https://agentskills.io/specification

---

## Overview

This document provides **complete, production-grade examples** of how to structure Agent Skills following the open standard. Use these templates as references when creating new skills.

**Quick Navigation:**
- [Complete Skill Example](#complete-skill-example)
- [Section-by-Section Examples](#section-by-section-examples)
- [references/ Directory Examples](#references-directory-examples)
- [scripts/ Directory Examples](#scripts-directory-examples)
- [assets/ Directory Examples](#assets-directory-examples)
- [Quality Validation Checklist](#quality-validation-checklist)

---

## Complete Skill Example

### Directory Structure

```
.agent/skills/fastify-jwt-authentication/
├── SKILL.md                    # Main skill file (REQUIRED)
├── scripts/
│   ├── test-jwt.sh            # Helper test script
│   └── generate-secret.js     # Secret generation utility
├── references/
│   ├── REFERENCE.md           # Detailed technical reference
│   ├── SECURITY.md            # Security best practices
│   └── MIGRATION.md           # Migration from other auth methods
└── assets/
    ├── diagrams/
    │   └── jwt-flow.png       # JWT authentication flow diagram
    └── templates/
        ├── .env.example       # Environment variables template
        └── auth.config.js     # Auth configuration template
```

### Complete SKILL.md Example

```markdown
---
name: fastify-jwt-authentication
description: Implement JWT-based authentication in Fastify applications using the @fastify/jwt plugin. Covers token generation, verification, route protection, and refresh token patterns. Use when building stateless authentication for Fastify APIs, securing endpoints, or implementing user sessions without server-side storage.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Fastify 4.x, and @fastify/jwt plugin.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: fastify
  category: backend
  runtime: nodejs
  platform: multi
  tags: [jwt, authentication, security, fastify, tokens, api-auth]
allowed-tools: Bash(npm:*) Bash(node:*) Read Write
---

# Fastify JWT Authentication

## When to use this skill

Use this skill when you need to implement JWT (JSON Web Token) authentication in a Fastify application for stateless, scalable API security.

**Primary Use Cases:**
- Building RESTful APIs that require user authentication
- Implementing stateless authentication for microservices architectures
- Adding token-based security to Fastify routes
- Creating protected resources with role-based access control
- Replacing session-based auth with token-based auth

**Trigger Keywords**: 
JWT, JSON Web Token, Fastify authentication, Fastify auth, bearer token, API security, protected routes, token validation, user authentication, stateless auth, @fastify/jwt, Fastify JWT plugin

**Applicable Situations:**
- **User Registration & Login**: Need to issue JWT tokens after successful authentication
- **API Route Protection**: Secure specific endpoints to require valid tokens
- **Microservice Authentication**: Share auth across multiple services using JWT
- **Mobile/SPA Backends**: Provide token-based auth for frontend applications
- **Session-less Systems**: Remove server-side session storage requirements
- **Role-Based Access**: Implement authorization with claims in JWT payload

**Related Skills**:
- `fastify-cors-configuration` - Configure CORS for auth endpoints
- `fastify-rate-limiting` - Prevent brute force attacks on login
- `jwt-security-best-practices` - General JWT security patterns
- `fastify-error-handling` - Handle authentication errors properly
- `nodejs-environment-variables` - Manage JWT secrets securely

**When NOT to use**:
- For simple public APIs with no authentication requirements
- When using OAuth/OIDC providers (use `clerk-integration` or `authjs-setup` instead)
- For server-side session management (use `@fastify/session` instead)
- When you need stateful sessions with server-side revocation
- For SSO implementations (use `openid-connect-implementation` instead)

**Example User Queries:**
- "How do I add authentication to my Fastify API?"
- "Implement JWT tokens in Fastify"
- "Secure Fastify routes with bearer tokens"
- "Set up user login with JWT in Fastify"
- "Protect API endpoints in Fastify"

---

## Prerequisites

### Required Tools
- **Node.js** (version 18.0.0 or higher)
- **npm** (version 8.0.0 or higher) or **pnpm** (version 7.0.0+)
- **Fastify** (version 4.0.0 or higher)
- **@fastify/jwt** plugin (version 7.0.0 or higher)

### Required Packages

```bash
# Install Fastify and JWT plugin
npm install fastify@^4.28.0 @fastify/jwt@^7.2.4

# For development/testing
npm install --save-dev @types/node@^20.11.0 typescript@^5.3.3
```

### Environment Requirements
- **Operating System**: Linux, macOS, or Windows with WSL
- **Runtime**: Node.js 18+ (LTS recommended)
- **Memory**: Minimum 512MB RAM
- **Network**: Not required for development, required for production token validation
- **Storage**: Minimal (tokens are stateless)

### Prior Knowledge
- Understanding of HTTP authentication and authorization
- Familiarity with Fastify framework basics (routes, plugins, decorators)
- Basic knowledge of JSON Web Tokens (structure, claims, signatures)
- Awareness of security best practices (secret management, HTTPS)

### Setup Steps

1. **Create a new Fastify project** (if starting fresh):
   ```bash
   mkdir fastify-auth-api && cd fastify-auth-api
   npm init -y
   npm install fastify @fastify/jwt
   ```

2. **Generate a secure JWT secret**:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   # Output: 64-character hex string (e.g., a1b2c3d4e5f6...)
   ```

3. **Create environment file**:
   ```bash
   cat > .env << EOF
   JWT_SECRET=your-generated-secret-here
   JWT_EXPIRES_IN=1h
   PORT=3000
   NODE_ENV=development
   EOF
   ```

4. **Verify installation**:
   ```bash
   node -e "console.log(require('fastify').VERSION)"
   # Should output: 4.28.0 or higher
   ```

---

## Instructions

### Step 1: Register the JWT Plugin

First, register the `@fastify/jwt` plugin with your Fastify instance.

```javascript
// server.js
import Fastify from 'fastify';
import jwt from '@fastify/jwt';

const fastify = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty'
    }
  }
});

// Register JWT plugin
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET, // Required: secret key for signing
  sign: {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  },
  verify: {
    algorithms: ['HS256'] // Explicitly set allowed algorithms
  }
});

// Verify plugin registration
console.log('JWT plugin registered successfully');
```

**Expected Output:**
```
JWT plugin registered successfully
```

**Why this step**: 
- Registers the JWT plugin globally on the Fastify instance
- Adds `fastify.jwt.sign()` and `fastify.jwt.verify()` methods
- Configures default signing and verification options
- Sets token expiration time

**Configuration Options:**
- `secret`: Secret key for HMAC algorithms (HS256, HS384, HS512)
- `sign.expiresIn`: Token lifetime ('1h', '7d', '30m', etc.)
- `verify.algorithms`: Allowed signature algorithms (security best practice)
- `verify.maxAge`: Maximum token age in seconds
- `decode.complete`: Return full token object (header + payload + signature)

### Step 2: Create Authentication Decorator

Create a reusable authentication decorator for protecting routes.

```javascript
// Add after plugin registration

// Decorator for authenticating requests
fastify.decorate('authenticate', async function(request, reply) {
  try {
    // Extract and verify JWT from Authorization header
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid or missing authentication token'
    });
  }
});

console.log('Authentication decorator added');
```

**Expected Output:**
```
Authentication decorator added
```

**Why this step**:
- Creates a reusable function for route protection
- Automatically extracts token from `Authorization: Bearer <token>` header
- Verifies token signature and expiration
- Adds decoded token data to `request.user`
- Provides consistent error handling

**How it works**:
1. `request.jwtVerify()` extracts the token from headers
2. Verifies the signature using the secret key
3. Checks token expiration
4. Decodes payload and assigns to `request.user`
5. Throws error if verification fails

### Step 3: Create Login Endpoint

Implement a login endpoint that validates credentials and issues JWT tokens.

```javascript
// Login route - issues JWT tokens
fastify.post('/login', {
  schema: {
    body: {
      type: 'object',
      required: ['username', 'password'],
      properties: {
        username: { type: 'string', minLength: 3 },
        password: { type: 'string', minLength: 6 }
      }
    },
    response: {
      200: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: {
            type: 'object',
            properties: {
              username: { type: 'string' },
              role: { type: 'string' }
            }
          }
        }
      }
    }
  }
}, async (request, reply) => {
  const { username, password } = request.body;
  
  // TODO: Replace with real database query
  // This is a simplified example - use bcrypt for password hashing
  const user = await validateCredentials(username, password);
  
  if (!user) {
    return reply.code(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid username or password'
    });
  }
  
  // Generate JWT token with user claims
  const token = fastify.jwt.sign({
    username: user.username,
    role: user.role,
    userId: user.id
  }, {
    expiresIn: '1h'
  });
  
  return {
    token,
    user: {
      username: user.username,
      role: user.role
    }
  };
});

// Helper function (replace with real DB query)
async function validateCredentials(username, password) {
  // Production: Query database and verify hashed password with bcrypt
  if (username === 'admin' && password === 'secure123') {
    return {
      id: 1,
      username: 'admin',
      role: 'administrator'
    };
  }
  return null;
}
```

**Expected Output** (when calling login endpoint):
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"secure123"}'
```
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwicm9sZSI6ImFkbWluaXN0cmF0b3IiLCJ1c2VySWQiOjEsImlhdCI6MTcwNTE1MDAwMCwiZXhwIjoxNzA1MTUzNjAwfQ.signature",
  "user": {
    "username": "admin",
    "role": "administrator"
  }
}
```

**Why this step**:
- Validates user credentials before issuing tokens
- Includes user claims in token payload (username, role, userId)
- Sets token expiration
- Returns token to client for subsequent requests
- Uses Fastify schema validation for request/response

**Security Notes**:
- Never store passwords in plain text (use bcrypt)
- Use HTTPS in production to protect tokens in transit
- Implement rate limiting on login endpoint
- Log failed login attempts for security monitoring

### Step 4: Protect Routes with Authentication

Use the authentication decorator to protect specific routes.

```javascript
// Protected route - requires valid JWT
fastify.get('/profile', {
  onRequest: [fastify.authenticate], // Apply authentication
  schema: {
    response: {
      200: {
        type: 'object',
        properties: {
          user: {
            type: 'object',
            properties: {
              username: { type: 'string' },
              role: { type: 'string' },
              userId: { type: 'number' }
            }
          },
          message: { type: 'string' }
        }
      }
    }
  }
}, async (request, reply) => {
  // request.user contains decoded JWT payload
  return {
    message: 'Access granted to protected resource',
    user: request.user
  };
});

// Admin-only route - requires JWT + role check
fastify.get('/admin', {
  onRequest: [fastify.authenticate],
}, async (request, reply) => {
  // Additional authorization check
  if (request.user.role !== 'administrator') {
    return reply.code(403).send({
      statusCode: 403,
      error: 'Forbidden',
      message: 'Insufficient permissions'
    });
  }
  
  return {
    message: 'Admin access granted',
    user: request.user
  };
});
```

**Expected Output** (calling protected endpoint with valid token):
```bash
curl http://localhost:3000/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```
```json
{
  "message": "Access granted to protected resource",
  "user": {
    "username": "admin",
    "role": "administrator",
    "userId": 1,
    "iat": 1705150000,
    "exp": 1705153600
  }
}
```

**Why this step**:
- Uses `onRequest` hook to run authentication before route handler
- Automatically rejects requests without valid tokens (401)
- Provides decoded token data via `request.user`
- Allows additional authorization checks (role-based access)

### Step 5: Start the Server and Test

Start the Fastify server and verify authentication works.

```javascript
// Start server
const start = async () => {
  try {
    await fastify.listen({
      port: process.env.PORT || 3000,
      host: '0.0.0.0'
    });
    
    console.log(`Server listening on ${fastify.server.address().port}`);
    console.log('JWT authentication enabled');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
```

**Verification Commands:**
```bash
# 1. Test login endpoint
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"secure123"}'

# Save the returned token
export TOKEN="<token-from-response>"

# 2. Test protected endpoint WITHOUT token (should fail)
curl http://localhost:3000/profile
# Expected: 401 Unauthorized

# 3. Test protected endpoint WITH token (should succeed)
curl http://localhost:3000/profile \
  -H "Authorization: Bearer $TOKEN"
# Expected: 200 OK with user data

# 4. Test with invalid token (should fail)
curl http://localhost:3000/profile \
  -H "Authorization: Bearer invalid.token.here"
# Expected: 401 Unauthorized
```

**Expected Results:**
- ✅ Login endpoint returns valid JWT token
- ✅ Protected endpoint rejects requests without token (401)
- ✅ Protected endpoint accepts valid token (200)
- ✅ Invalid/expired tokens are rejected
- ✅ Admin route checks role claim

---

## Examples

### Example 1: Basic JWT Authentication Flow

**Scenario**: Implement complete login and protected resource access.

**Complete Code:**
```javascript
// server.js
import Fastify from 'fastify';
import jwt from '@fastify/jwt';
import 'dotenv/config';

const fastify = Fastify({ logger: true });

// Register JWT plugin
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  sign: { expiresIn: '1h' }
});

// Authentication decorator
fastify.decorate('authenticate', async function(request, reply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Invalid token' });
  }
});

// Login endpoint
fastify.post('/login', async (request, reply) => {
  const { username, password } = request.body;
  
  // Simplified validation (use database in production)
  if (username === 'admin' && password === 'secure123') {
    const token = fastify.jwt.sign({
      username,
      role: 'admin',
      iat: Math.floor(Date.now() / 1000)
    });
    
    return { token };
  }
  
  return reply.code(401).send({ error: 'Invalid credentials' });
});

// Protected endpoint
fastify.get('/protected', {
  onRequest: [fastify.authenticate]
}, async (request, reply) => {
  return {
    message: 'Access granted',
    user: request.user
  };
});

// Start server
await fastify.listen({ port: 3000 });
console.log('Server running on http://localhost:3000');
```

**Environment Setup:**
```bash
# .env file
JWT_SECRET=a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456
```

**Test Flow:**
```bash
# 1. Login
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"secure123"}'

# Response:
# {
#   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
# }

# 2. Access protected resource
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
curl http://localhost:3000/protected \
  -H "Authorization: Bearer $TOKEN"

# Response:
# {
#   "message": "Access granted",
#   "user": {
#     "username": "admin",
#     "role": "admin",
#     "iat": 1705150000,
#     "exp": 1705153600
#   }
# }
```

**Explanation**:
1. **Plugin Registration**: Configures JWT with secret and expiration
2. **Decorator Creation**: Makes `authenticate` available to all routes
3. **Login Logic**: Validates credentials and signs JWT with user claims
4. **Route Protection**: Uses `onRequest` hook to verify JWT before handler
5. **Token Verification**: Automatic extraction from `Authorization` header

**Why this works**: 
- Fastify's plugin system makes JWT available throughout the app
- Decorators provide reusable authentication logic
- `onRequest` hooks run before route handlers
- Tokens are stateless, requiring no server-side session storage

---

### Example 2: JWT with Refresh Tokens

**Scenario**: Implement access and refresh token pattern for better security.

**Complete Code:**
```javascript
import Fastify from 'fastify';
import jwt from '@fastify/jwt';

const fastify = Fastify({ logger: true });

// Register JWT for access tokens
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  namespace: 'security', // Namespace to avoid conflicts
  jwtSign: 'securitySign',
  jwtVerify: 'securityVerify'
});

// Register JWT for refresh tokens (longer expiration)
await fastify.register(jwt, {
  secret: process.env.JWT_REFRESH_SECRET,
  namespace: 'refresh',
  jwtSign: 'refreshSign',
  jwtVerify: 'refreshVerify'
});

// Authentication decorator
fastify.decorate('authenticate', async function(request, reply) {
  try {
    await request.jwtVerify({ onlyCookie: false });
  } catch (err) {
    reply.code(401).send({ error: 'Invalid access token' });
  }
});

// Login endpoint - issues both tokens
fastify.post('/login', async (request, reply) => {
  const { username, password } = request.body;
  
  // Validate credentials (simplified)
  if (username === 'admin' && password === 'secure123') {
    // Short-lived access token (15 minutes)
    const accessToken = await reply.securitySign({
      username,
      role: 'admin'
    }, { expiresIn: '15m' });
    
    // Long-lived refresh token (7 days)
    const refreshToken = await reply.refreshSign({
      username
    }, { expiresIn: '7d' });
    
    return {
      accessToken,
      refreshToken,
      expiresIn: 900 // 15 minutes in seconds
    };
  }
  
  return reply.code(401).send({ error: 'Invalid credentials' });
});

// Refresh endpoint - issues new access token
fastify.post('/refresh', async (request, reply) => {
  try {
    const { refreshToken } = request.body;
    
    // Verify refresh token
    const decoded = await fastify.refreshVerify(refreshToken);
    
    // Issue new access token
    const accessToken = await reply.securitySign({
      username: decoded.username,
      role: 'admin'
    }, { expiresIn: '15m' });
    
    return {
      accessToken,
      expiresIn: 900
    };
  } catch (err) {
    return reply.code(401).send({ error: 'Invalid refresh token' });
  }
});

// Protected route
fastify.get('/profile', {
  onRequest: [fastify.authenticate]
}, async (request, reply) => {
  return { user: request.user };
});

await fastify.listen({ port: 3000 });
```

**Test Flow:**
```bash
# 1. Login to get both tokens
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"secure123"}'

# Response:
# {
#   "accessToken": "eyJ...",
#   "refreshToken": "eyJ...",
#   "expiresIn": 900
# }

# 2. Use access token normally
curl http://localhost:3000/profile \
  -H "Authorization: Bearer <accessToken>"

# 3. When access token expires, use refresh token
curl -X POST http://localhost:3000/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refreshToken>"}'

# Response:
# {
#   "accessToken": "eyJ...",
#   "expiresIn": 900
# }
```

**Explanation**:
1. **Dual JWT Registration**: Separate secrets and namespaces for access/refresh
2. **Short Access Tokens**: 15 minutes reduces risk if compromised
3. **Long Refresh Tokens**: 7 days reduces frequency of re-authentication
4. **Token Rotation**: Refresh endpoint issues new access tokens
5. **Security Boundary**: Refresh tokens only used for token renewal

**Production Considerations**:
- Store refresh tokens securely (HttpOnly cookies or secure storage)
- Implement refresh token rotation (invalidate old on use)
- Add refresh token revocation to database for logout
- Use different secrets for access and refresh tokens
- Monitor refresh token usage for suspicious activity

**Why this approach**:
- Minimizes window of exposure for compromised access tokens
- Reduces need for frequent user re-authentication
- Allows immediate revocation of refresh tokens
- Balances security with user experience

---

### Example 3: Role-Based Access Control (RBAC)

**Scenario**: Implement authorization with role checking.

**Complete Code:**
```javascript
import Fastify from 'fastify';
import jwt from '@fastify/jwt';

const fastify = Fastify({ logger: true });

await fastify.register(jwt, {
  secret: process.env.JWT_SECRET
});

// Authentication decorator
fastify.decorate('authenticate', async function(request, reply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Authentication required' });
  }
});

// Authorization decorator - checks roles
fastify.decorate('authorize', (...allowedRoles) => {
  return async (request, reply) => {
    const userRole = request.user?.role;
    
    if (!userRole || !allowedRoles.includes(userRole)) {
      return reply.code(403).send({
        error: 'Forbidden',
        message: `Requires one of: ${allowedRoles.join(', ')}`
      });
    }
  };
});

// Login with role assignment
fastify.post('/login', async (request, reply) => {
  const { username, password } = request.body;
  
  // Get user from database (simplified)
  const users = {
    'admin': { password: 'admin123', role: 'administrator' },
    'user': { password: 'user123', role: 'user' },
    'guest': { password: 'guest123', role: 'guest' }
  };
  
  const user = users[username];
  if (!user || user.password !== password) {
    return reply.code(401).send({ error: 'Invalid credentials' });
  }
  
  const token = fastify.jwt.sign({
    username,
    role: user.role
  });
  
  return { token, role: user.role };
});

// Public endpoint - no auth required
fastify.get('/public', async (request, reply) => {
  return { message: 'Public access' };
});

// User endpoint - any authenticated user
fastify.get('/user/dashboard', {
  onRequest: [
    fastify.authenticate,
    fastify.authorize('user', 'administrator')
  ]
}, async (request, reply) => {
  return {
    message: 'User dashboard',
    user: request.user
  };
});

// Admin endpoint - administrators only
fastify.get('/admin/users', {
  onRequest: [
    fastify.authenticate,
    fastify.authorize('administrator')
  ]
}, async (request, reply) => {
  return {
    message: 'Admin access granted',
    users: ['user1', 'user2', 'admin']
  };
});

// Multi-role endpoint
fastify.delete('/admin/posts/:id', {
  onRequest: [
    fastify.authenticate,
    fastify.authorize('administrator', 'moderator')
  ]
}, async (request, reply) => {
  return {
    message: 'Post deleted',
    postId: request.params.id,
    deletedBy: request.user.username
  };
});

await fastify.listen({ port: 3000 });
```

**Test Flow:**
```bash
# 1. Login as regular user
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user","password":"user123"}'
# Response: { "token": "...", "role": "user" }

USER_TOKEN="<user-token>"

# 2. Login as admin
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
# Response: { "token": "...", "role": "administrator" }

ADMIN_TOKEN="<admin-token>"

# 3. Access user dashboard (both can access)
curl http://localhost:3000/user/dashboard \
  -H "Authorization: Bearer $USER_TOKEN"
# Response: 200 OK

curl http://localhost:3000/user/dashboard \
  -H "Authorization: Bearer $ADMIN_TOKEN"
# Response: 200 OK

# 4. Access admin endpoint (only admin can access)
curl http://localhost:3000/admin/users \
  -H "Authorization: Bearer $USER_TOKEN"
# Response: 403 Forbidden

curl http://localhost:3000/admin/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"
# Response: 200 OK with user list
```

**Explanation**:
1. **Authorize Decorator**: Reusable role-checking function
2. **Multi-Role Support**: Can specify multiple allowed roles
3. **Hook Chaining**: `onRequest: [authenticate, authorize(...)]`
4. **Clear Error Messages**: 401 for missing auth, 403 for insufficient permissions
5. **Flexible Access Control**: Easy to add/modify role requirements

**Production Considerations**:
- Store roles in database with user records
- Implement hierarchical roles (admin > moderator > user)
- Add permission granularity beyond simple roles
- Log authorization failures for security monitoring
- Consider attribute-based access control (ABAC) for complex scenarios

---

## Edge Cases

### Case 1: Missing or Malformed Authorization Header

**Scenario**: Request to protected endpoint without token or with malformed header.

**Symptoms**:
- 401 Unauthorized response
- Error message: "Invalid or missing authentication token"
- Request never reaches route handler

**Error Examples**:
```bash
# No Authorization header
curl http://localhost:3000/protected

# Malformed header (missing "Bearer" prefix)
curl http://localhost:3000/protected \
  -H "Authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Wrong header name
curl http://localhost:3000/protected \
  -H "Auth: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Error Messages**:
```json
{
  "statusCode": 401,
  "error": "Unauthorized",
  "message": "Invalid or missing authentication token"
}
```

**Handling Strategy**:
```javascript
// Improved authentication decorator with detailed errors
fastify.decorate('authenticate', async function(request, reply) {
  try {
    // Check if Authorization header exists
    const authHeader = request.headers.authorization;
    
    if (!authHeader) {
      return reply.code(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Missing Authorization header',
        hint: 'Include "Authorization: Bearer <token>" header'
      });
    }
    
    // Check Bearer prefix
    if (!authHeader.startsWith('Bearer ')) {
      return reply.code(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Malformed Authorization header',
        hint: 'Format should be "Bearer <token>"'
      });
    }
    
    // Verify JWT
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: err.message || 'Invalid authentication token'
    });
  }
});
```

**Prevention**:
- Document authentication requirements clearly in API docs
- Provide helpful error messages with format hints
- Use API testing tools to validate auth headers
- Implement request logging to track malformed requests

**Client-Side Fix**:
```javascript
// Correct way to include token
const response = await fetch('/protected', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

### Case 2: Expired JWT Token

**Scenario**: User attempts to access protected endpoint with expired token.

**Symptoms**:
- 401 Unauthorized response
- Error message mentions token expiration
- Token was valid previously but now rejected

**Error Message**:
```json
{
  "statusCode": 401,
  "error": "Unauthorized",
  "message": "jwt expired"
}
```

**Root Cause**: 
- Token `exp` (expiration) claim is in the past
- System time drift between servers
- Token lifetime too short for use case

**Handling Strategy**:
```javascript
// Enhanced error handling for expired tokens
fastify.decorate('authenticate', async function(request, reply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    // Check if token is expired
    if (err.message === 'jwt expired') {
      return reply.code(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Token has expired',
        code: 'TOKEN_EXPIRED',
        hint: 'Please login again or use refresh token'
      });
    }
    
    // Other JWT errors
    reply.code(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: err.message
    });
  }
});

// Client can detect and handle TOKEN_EXPIRED
```

**Resolution**:

**Option 1: Implement Refresh Tokens**
```javascript
// See Example 2 for complete refresh token implementation
fastify.post('/refresh', async (request, reply) => {
  const { refreshToken } = request.body;
  
  const decoded = await fastify.refreshVerify(refreshToken);
  const newAccessToken = await reply.securitySign(
    { username: decoded.username },
    { expiresIn: '15m' }
  );
  
  return { accessToken: newAccessToken };
});
```

**Option 2: Increase Token Lifetime**
```javascript
// Adjust expiration for your use case
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  sign: {
    expiresIn: '24h' // Longer expiration
  }
});
```

**Client-Side Handling**:
```javascript
// Detect expired token and refresh
async function makeAuthenticatedRequest(url, options = {}) {
  let token = localStorage.getItem('accessToken');
  
  let response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    }
  });
  
  // If token expired, try to refresh
  if (response.status === 401) {
    const data = await response.json();
    
    if (data.code === 'TOKEN_EXPIRED') {
      const refreshToken = localStorage.getItem('refreshToken');
      
      // Get new access token
      const refreshResponse = await fetch('/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      
      if (refreshResponse.ok) {
        const { accessToken } = await refreshResponse.json();
        localStorage.setItem('accessToken', accessToken);
        
        // Retry original request with new token
        response = await fetch(url, {
          ...options,
          headers: {
            ...options.headers,
            'Authorization': `Bearer ${accessToken}`
          }
        });
      }
    }
  }
  
  return response;
}
```

**Prevention**:
- Choose appropriate token lifetimes for your use case
- Implement refresh token pattern for long sessions
- Monitor token expiration times
- Ensure server time synchronization (NTP)
- Add `nbf` (not before) claim for future-dated tokens

---

### Case 3: JWT Secret Mismatch or Rotation

**Scenario**: Token signed with different secret than server is using for verification.

**Symptoms**:
- 401 Unauthorized response
- Error message: "invalid signature"
- All tokens suddenly fail after secret rotation
- Tokens work in one environment but not another

**Error Message**:
```json
{
  "statusCode": 401,
  "error": "Unauthorized",
  "message": "invalid signature"
}
```

**Root Cause**:
- JWT secret changed without invalidating old tokens
- Different secrets in different environments
- Tokens issued by different service with different secret
- Load balancer routing to servers with different secrets

**Resolution**:

**Option 1: Graceful Secret Rotation**
```javascript
// Support multiple secrets during rotation period
await fastify.register(jwt, {
  secret: {
    private: process.env.JWT_SECRET_NEW,      // For signing
    public: [                                   // For verification
      process.env.JWT_SECRET_NEW,
      process.env.JWT_SECRET_OLD  // Temporarily support old secret
    ]
  },
  sign: {
    expiresIn: '1h'
  }
});

// After rotation period (e.g., max token lifetime), remove old secret
```

**Option 2: Force Re-authentication**
```javascript
// On secret change, increment a version
const JWT_VERSION = 2;

// Include version in token
const token = fastify.jwt.sign({
  username: user.username,
  version: JWT_VERSION
});

// Verify version on protected routes
fastify.decorate('authenticate', async function(request, reply) {
  try {
    await request.jwtVerify();
    
    // Reject old token versions
    if (request.user.version !== JWT_VERSION) {
      return reply.code(401).send({
        error: 'Token version outdated',
        code: 'TOKEN_VERSION_MISMATCH',
        message: 'Please login again'
      });
    }
  } catch (err) {
    reply.code(401).send({ error: err.message });
  }
});
```

**Option 3: Database Token Revocation**
```javascript
// Track valid tokens in database (for critical systems)
import { tokenBlacklist } from './database.js';

fastify.decorate('authenticate', async function(request, reply) {
  try {
    await request.jwtVerify();
    
    // Check if token is revoked
    const isRevoked = await tokenBlacklist.has(request.user.jti);
    if (isRevoked) {
      return reply.code(401).send({
        error: 'Token revoked',
        message: 'Please login again'
      });
    }
  } catch (err) {
    reply.code(401).send({ error: err.message });
  }
});

// Revoke on logout
fastify.post('/logout', {
  onRequest: [fastify.authenticate]
}, async (request, reply) => {
  await tokenBlacklist.add(request.user.jti, {
    expiresAt: new Date(request.user.exp * 1000)
  });
  
  return { message: 'Logged out successfully' };
});
```

**Prevention**:
- Use environment variables for secrets (never hardcode)
- Ensure consistent secrets across all app instances
- Plan secret rotation strategy before deployment
- Use version claims to manage token generations
- Document secret management procedures

**Monitoring**:
```javascript
// Log signature verification failures
fastify.addHook('onError', async (request, reply, error) => {
  if (error.message === 'invalid signature') {
    fastify.log.warn({
      event: 'jwt_signature_mismatch',
      path: request.url,
      method: request.method,
      timestamp: new Date().toISOString()
    });
  }
});
```

---

### Case 4: Token Tampering or Manipulation

**Scenario**: Attacker modifies JWT payload to escalate privileges.

**Symptoms**:
- Signature verification fails
- Error: "invalid signature"
- Token payload doesn't match signature

**Attack Example**:
```javascript
// Original token (base64-encoded):
// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6InVzZXIiLCJyb2xlIjoidXNlciJ9.signature

// Attacker decodes payload:
// { "username": "user", "role": "user" }

// Attacker modifies to:
// { "username": "user", "role": "admin" }

// Attacker re-encodes and sends - will be REJECTED
```

**Security Validation**:
```javascript
// JWT plugin automatically validates signature
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  verify: {
    algorithms: ['HS256'], // Explicitly whitelist algorithms
    // Prevent "none" algorithm attack
  }
});

// Additional validation in decorator
fastify.decorate('authenticate', async function(request, reply) {
  try {
    // Signature verified automatically
    await request.jwtVerify();
    
    // Additional integrity checks
    const user = request.user;
    
    // Validate claim types
    if (typeof user.username !== 'string') {
      throw new Error('Invalid username type');
    }
    
    // Validate role enum
    const validRoles = ['user', 'admin', 'moderator'];
    if (!validRoles.includes(user.role)) {
      throw new Error('Invalid role value');
    }
    
  } catch (err) {
    reply.code(401).send({
      error: 'Token validation failed',
      message: err.message
    });
  }
});
```

**Prevention**:
- **Never** use `algorithm: 'none'`
- Explicitly whitelist allowed algorithms
- Use strong, random secrets (32+ bytes)
- Validate claim values and types
- Store secrets in secure vaults (not in code)
- Rotate secrets periodically

**Attack Detection**:
```javascript
// Log suspicious token activity
let failedAttempts = new Map();

fastify.addHook('onError', async (request, reply, error) => {
  if (error.message === 'invalid signature') {
    const ip = request.ip;
    const count = (failedAttempts.get(ip) || 0) + 1;
    failedAttempts.set(ip, count);
    
    if (count > 5) {
      fastify.log.error({
        event: 'potential_token_tampering',
        ip,
        attempts: count,
        path: request.url
      });
      
      // Consider blocking IP or triggering alert
    }
  }
});
```

---

## Troubleshooting

### Issue 1: "Cannot read property 'sign' of undefined"

**Symptom**:
```
TypeError: Cannot read property 'sign' of undefined
    at /app/server.js:25:30
```

**Possible Causes**:
1. JWT plugin not registered correctly
2. Using `fastify.jwt.sign()` before plugin initialization
3. Typo in plugin namespace

**Diagnostic Steps**:

1. **Verify plugin registration:**
   ```bash
   # Check if plugin is registered
   node -e "
   import('./server.js').then(app => {
     console.log('JWT methods:', Object.keys(app.jwt || {}));
   });
   "
   ```

2. **Check plugin load order:**
   ```javascript
   // Ensure plugins load before routes
   await fastify.register(jwt, { secret: process.env.JWT_SECRET });
   console.log('JWT plugin loaded:', !!fastify.jwt); // Should be true
   
   // Then define routes
   fastify.post('/login', ...);
   ```

3. **Verify secret is set:**
   ```bash
   node -e "console.log('JWT_SECRET:', process.env.JWT_SECRET)"
   ```

**Solution**:

```javascript
// ✅ CORRECT: Plugin registered before use
import Fastify from 'fastify';
import jwt from '@fastify/jwt';

const fastify = Fastify();

// Register plugin FIRST
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'fallback-secret-for-dev'
});

// Verify registration
if (!fastify.jwt) {
  throw new Error('JWT plugin failed to register');
}

// THEN use it in routes
fastify.post('/login', async (request, reply) => {
  const token = fastify.jwt.sign({ user: 'data' }); // ✅ Works
  return { token };
});
```

```javascript
// ❌ INCORRECT: Using before registration
const fastify = Fastify();

fastify.post('/login', async (request, reply) => {
  const token = fastify.jwt.sign({ user: 'data' }); // ❌ Error!
  return { token };
});

// Register plugin AFTER routes
await fastify.register(jwt, { secret: '...' });
```

**Verification**:
```bash
# Test if fix worked
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test"}'

# Should return token, not error
```

---

### Issue 2: "jwt must be provided" or "Authorization header required"

**Symptom**:
```json
{
  "statusCode": 401,
  "error": "Unauthorized",
  "message": "Authorization header is missing"
}
```

**Possible Causes**:
1. Client not sending Authorization header
2. Header name misspelled (e.g., "Authorisation")
3. CORS preventing header from being sent
4. Proxy/load balancer stripping headers

**Diagnostic Steps**:

1. **Check request headers:**
   ```bash
   # Use curl with verbose output
   curl -v http://localhost:3000/protected \
     -H "Authorization: Bearer YOUR_TOKEN"
   
   # Look for line:
   # > Authorization: Bearer YOUR_TOKEN
   ```

2. **Log incoming headers:**
   ```javascript
   fastify.addHook('onRequest', async (request, reply) => {
     console.log('Headers:', request.headers);
   });
   ```

3. **Test with different clients:**
   ```javascript
   // Fetch API
   fetch('/protected', {
     headers: {
       'Authorization': `Bearer ${token}`
     }
   });
   
   // Axios
   axios.get('/protected', {
     headers: {
       'Authorization': `Bearer ${token}`
     }
   });
   ```

**Solution**:

**Server-side** (already correct):
```javascript
fastify.decorate('authenticate', async function(request, reply) {
  try {
    await request.jwtVerify(); // Automatically reads Authorization header
  } catch (err) {
    reply.code(401).send({ error: 'Authentication required' });
  }
});
```

**Client-side fixes**:

```javascript
// ✅ CORRECT: Proper header format
const response = await fetch('/protected', {
  headers: {
    'Authorization': `Bearer ${token}` // Note: "Bearer " prefix with space
  }
});
```

```javascript
// ❌ INCORRECT: Common mistakes
await fetch('/protected', {
  headers: {
    'Auth': `Bearer ${token}` // Wrong header name
  }
});

await fetch('/protected', {
  headers: {
    'Authorization': token // Missing "Bearer" prefix
  }
});

await fetch('/protected', {
  headers: {
    'Authorization': `bearer ${token}` // Lowercase "bearer" - some servers reject
  }
});
```

**CORS Configuration** (if cross-origin):
```javascript
import cors from '@fastify/cors';

await fastify.register(cors, {
  origin: true,
  credentials: true,
  exposedHeaders: ['Authorization'], // Allow Authorization header
  allowedHeaders: ['Authorization', 'Content-Type']
});
```

**Verification**:
```bash
# Test with token
TOKEN="your-jwt-token-here"
curl http://localhost:3000/protected \
  -H "Authorization: Bearer $TOKEN"

# Should return 200, not 401
```

---

### Issue 3: High Memory Usage or Performance Degradation

**Symptom**:
- Memory usage increases over time
- Response times degrade
- Server becomes unresponsive after running for hours

**Possible Causes**:
1. Not cleaning up expired tokens in blacklist
2. Storing tokens in memory indefinitely
3. Large token payloads
4. Excessive logging

**Diagnostic Steps**:

1. **Monitor memory:**
   ```bash
   # Check Node.js memory usage
   node --expose-gc server.js
   
   # Or use process monitoring
   pm2 monit
   ```

2. **Profile token operations:**
   ```javascript
   import { performance } from 'perf_hooks';
   
   fastify.addHook('onRequest', async (request, reply) => {
     request.startTime = performance.now();
   });
   
   fastify.addHook('onResponse', async (request, reply) => {
     const duration = performance.now() - request.startTime;
     if (duration > 100) {
       fastify.log.warn({
         event: 'slow_auth',
         duration,
         path: request.url
       });
     }
   });
   ```

3. **Check token size:**
   ```javascript
   const token = fastify.jwt.sign({ data: 'here' });
   console.log('Token size:', Buffer.from(token).length, 'bytes');
   // Should be < 1KB typically
   ```

**Solution**:

**1. Optimize Token Payload:**
```javascript
// ❌ BAD: Large payload
const token = fastify.jwt.sign({
  username: user.username,
  email: user.email,
  profile: user.fullProfile, // Could be large object
  permissions: user.allPermissions, // Large array
  metadata: user.metadata // Extra data
});

// ✅ GOOD: Minimal payload
const token = fastify.jwt.sign({
  sub: user.id, // Just user ID
  role: user.role,
  iat: Math.floor(Date.now() / 1000)
  // Fetch full user data from DB when needed
});
```

**2. Clean Up Token Blacklist:**
```javascript
// If using token revocation
import { tokenBlacklist } from './database.js';

// Periodically clean expired tokens
setInterval(async () => {
  const now = Date.now();
  await tokenBlacklist.removeExpired(now);
}, 3600000); // Every hour
```

**3. Rate Limit Token Generation:**
```javascript
import rateLimit from '@fastify/rate-limit';

await fastify.register(rateLimit, {
  max: 5, // Max 5 login attempts
  timeWindow: '1 minute',
  addHeaders: {
    'x-ratelimit-limit': true,
    'x-ratelimit-remaining': true,
    'x-ratelimit-reset': true
  }
});

// Apply to login endpoint
fastify.post('/login', {
  config: {
    rateLimit: {
      max: 5,
      timeWindow: '15 minutes'
    }
  }
}, async (request, reply) => {
  // Login logic
});
```

**4. Use Connection Pooling:**
```javascript
// If validating tokens against database
import { Pool } from 'pg';

const pool = new Pool({
  max: 20, // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

// Reuse connections
async function validateUser(userId) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    );
    return result.rows[0];
  } finally {
    client.release(); // Return to pool
  }
}
```

**Verification**:
```bash
# Load test to verify performance
npx autocannon -c 100 -d 30 http://localhost:3000/protected \
  -H "Authorization: Bearer YOUR_TOKEN"

# Monitor during test
while true; do
  ps aux | grep node | grep -v grep
  sleep 5
done
```

---

## Best Practices

### 1. Use Environment Variables for Secrets

**Why**: Hardcoded secrets in source code are a critical security vulnerability. Environment variables keep secrets out of version control and allow different secrets per environment.

**How**:

```javascript
// ✅ GOOD: Load from environment
import 'dotenv/config'; // For local development

await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  sign: {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  }
});

// Validate secret exists on startup
if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET environment variable is required');
  process.exit(1);
}
```

```javascript
// ❌ BAD: Hardcoded secret
await fastify.register(jwt, {
  secret: 'my-secret-key-123' // Never do this!
});
```

**Environment File** (`.env`):
```bash
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=f6e5d4c3b2a1098765432109876543210fedcba0987654321fedcba098765432
NODE_ENV=development
```

**Production Deployment**:
```bash
# Kubernetes Secret
kubectl create secret generic jwt-secrets \
  --from-literal=JWT_SECRET=$(openssl rand -hex 32)

# Docker Compose
environment:
  - JWT_SECRET=${JWT_SECRET}

# AWS Parameter Store
aws ssm put-parameter \
  --name /myapp/jwt-secret \
  --value $(openssl rand -hex 32) \
  --type SecureString
```

**Production Impact**: Prevents secrets from leaking in version control, logs, or error messages. Allows easy secret rotation without code changes.

---

### 2. Implement Proper Error Handling

**Why**: Generic error messages leak information to attackers. Specific errors help legitimate users debug issues.

**How**:

```javascript
// ✅ GOOD: Detailed but safe error handling
fastify.decorate('authenticate', async function(request, reply) {
  try {
    const authHeader = request.headers.authorization;
    
    if (!authHeader) {
      return reply.code(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Missing Authorization header',
        // Help for legitimate users
        hint: 'Include "Authorization: Bearer <token>" in request headers'
      });
    }
    
    if (!authHeader.startsWith('Bearer ')) {
      return reply.code(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Malformed Authorization header',
        hint: 'Format: "Bearer <token>"'
      });
    }
    
    await request.jwtVerify();
    
  } catch (err) {
    // Map JWT library errors to user-friendly messages
    const errorMap = {
      'jwt expired': {
        code: 'TOKEN_EXPIRED',
        message: 'Token has expired',
        hint: 'Please login again or refresh your token'
      },
      'invalid signature': {
        code: 'INVALID_SIGNATURE',
        message: 'Token signature is invalid',
        hint: 'Token may have been tampered with'
      },
      'jwt malformed': {
        code: 'MALFORMED_TOKEN',
        message: 'Token format is invalid',
        hint: 'Ensure token is a valid JWT'
      }
    };
    
    const errorInfo = errorMap[err.message] || {
      code: 'AUTH_ERROR',
      message: 'Authentication failed',
      hint: 'Check your credentials and try again'
    };
    
    // Log technical details server-side only
    request.log.warn({
      event: 'auth_failed',
      error: err.message,
      path: request.url,
      ip: request.ip
    });
    
    // Return safe error to client
    return reply.code(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      ...errorInfo
    });
  }
});
```

```javascript
// ❌ BAD: Leaks implementation details
catch (err) {
  return reply.code(401).send({
    error: err.stack, // Exposes code structure
    secret: process.env.JWT_SECRET // NEVER!
  });
}
```

**Key Points**:
- Use specific error codes for client-side handling
- Provide hints for legitimate users
- Never expose secrets, stack traces, or internal paths
- Log detailed errors server-side for debugging
- Map technical errors to user-friendly messages

**Production Impact**: Prevents information leakage while helping legitimate users resolve issues. Improves developer experience and security.

---

### 3. Set Appropriate Token Expiration

**Why**: Balance security (short tokens) with user experience (not too frequent login). Different tokens need different lifetimes.

**How**:

```javascript
// ✅ GOOD: Different expiration for different token types
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  namespace: 'access',
  jwtSign: 'accessSign'
});

await fastify.register(jwt, {
  secret: process.env.JWT_REFRESH_SECRET,
  namespace: 'refresh',
  jwtSign: 'refreshSign'
});

// Short-lived access token (15 minutes)
const accessToken = await reply.accessSign({
  userId: user.id,
  role: user.role
}, {
  expiresIn: '15m'
});

// Long-lived refresh token (7 days)
const refreshToken = await reply.refreshSign({
  userId: user.id,
  type: 'refresh'
}, {
  expiresIn: '7d'
});
```

**Token Lifetime Guidelines**:

| Token Type | Recommended Lifetime | Use Case |
|------------|---------------------|----------|
| Access Token | 15 minutes - 1 hour | API requests |
| Refresh Token | 7 days - 30 days | Token renewal |
| API Key | Never expires | Service-to-service |
| Email Verification | 24 hours | One-time action |
| Password Reset | 1 hour | Security-sensitive |
| Remember Me | 30 days | User convenience |

**Implementation**:
```javascript
// Context-aware expiration
function getTokenExpiration(context) {
  const expirations = {
    'api': '15m',      // Short for security
    'web': '1h',       // Moderate for UX
    'mobile': '24h',   // Longer for native apps
    'admin': '15m',    // Shortest for privileged
    'public': '5m'     // Very short for public
  };
  
  return expirations[context] || '15m';
}

const token = fastify.jwt.sign(
  { userId: user.id },
  { expiresIn: getTokenExpiration('web') }
);
```

**Anti-pattern to avoid**:
```javascript
// ❌ BAD: Never-expiring tokens
const token = fastify.jwt.sign({ userId: user.id });
// No expiration = security risk

// ❌ BAD: Too long expiration
const token = fastify.jwt.sign(
  { userId: user.id },
  { expiresIn: '365d' } // 1 year is too long
);
```

**Production Impact**: Reduces attack window if tokens are compromised while minimizing user friction from re-authentication.

---

### 4. Use HTTPS in Production

**Why**: JWTs transmitted over HTTP can be intercepted. HTTPS encrypts transport layer.

**How**:

```javascript
// ✅ GOOD: Enforce HTTPS in production
import Fastify from 'fastify';

const fastify = Fastify({
  logger: true,
  https: process.env.NODE_ENV === 'production' ? {
    key: fs.readFileSync('./ssl/private-key.pem'),
    cert: fs.readFileSync('./ssl/certificate.pem')
  } : null
});

// Redirect HTTP to HTTPS in production
if (process.env.NODE_ENV === 'production') {
  fastify.addHook('onRequest', async (request, reply) => {
    if (request.headers['x-forwarded-proto'] !== 'https') {
      return reply.redirect(301, `https://${request.hostname}${request.url}`);
    }
  });
}

// Set secure headers
await fastify.register(import('@fastify/helmet'), {
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  }
});
```

**Deployment Example (nginx)**:
```nginx
# nginx configuration
server {
    listen 80;
    server_name api.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.example.com;
    
    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Production Impact**: Prevents man-in-the-middle attacks, token interception, and credential theft. Required for production APIs.

---

### 5. Implement Rate Limiting

**Why**: Prevent brute force attacks on login endpoints and DoS attacks on token verification.

**How**:

```javascript
// ✅ GOOD: Rate limit authentication endpoints
import rateLimit from '@fastify/rate-limit';

await fastify.register(rateLimit, {
  global: false // Don't apply to all routes
});

// Strict limits on login
fastify.post('/login', {
  config: {
    rateLimit: {
      max: 5,                    // 5 attempts
      timeWindow: '15 minutes',  // Per 15 minutes
      ban: 3,                    // Ban after 3 violations
      banDuration: '1 hour'      // Ban for 1 hour
    }
  }
}, async (request, reply) => {
  // Login logic
});

// Moderate limits on protected routes
fastify.get('/protected', {
  onRequest: [fastify.authenticate],
  config: {
    rateLimit: {
      max: 100,                 // 100 requests
      timeWindow: '1 minute'    // Per minute
    }
  }
}, async (request, reply) => {
  return { data: 'protected' };
});

// Per-user rate limiting
fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
  keyGenerator: (request) => {
    // Rate limit per authenticated user
    return request.user?.userId || request.ip;
  }
});
```

**Redis-backed Rate Limiting** (for distributed systems):
```javascript
import rateLimit from '@fastify/rate-limit';
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

await fastify.register(rateLimit, {
  global: false,
  redis: redis,  // Share limits across servers
  nameSpace: 'rl:',
  continueExceeding: true,
  skipOnError: true  // Don't fail if Redis is down
});
```

**Custom Error Response**:
```javascript
await fastify.register(rateLimit, {
  max: 5,
  timeWindow: '15 minutes',
  errorResponseBuilder: (request, context) => {
    return {
      statusCode: 429,
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Try again in ${Math.ceil(context.ttl / 1000)} seconds.`,
      retryAfter: Math.ceil(context.ttl / 1000)
    };
  }
});
```

**Production Impact**: Prevents brute force attacks, credential stuffing, and protects against DoS. Critical for public-facing authentication endpoints.

---

## Success Criteria

### Functional Requirements

- [ ] **Login endpoint returns valid JWT token**
  ```bash
  # Verification
  curl -X POST http://localhost:3000/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"secure123"}' \
    | jq '.token' | jwt decode -
  # Should show valid JWT structure with claims
  ```

- [ ] **Protected endpoint rejects requests without token (401)**
  ```bash
  curl -i http://localhost:3000/protected
  # Should return HTTP/1.1 401 Unauthorized
  ```

- [ ] **Protected endpoint accepts requests with valid token (200)**
  ```bash
  TOKEN=$(curl -X POST http://localhost:3000/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"secure123"}' \
    | jq -r '.token')
  
  curl -i http://localhost:3000/protected \
    -H "Authorization: Bearer $TOKEN"
  # Should return HTTP/1.1 200 OK
  ```

- [ ] **Token payload contains expected claims (username, role, iat, exp)**
  ```bash
  echo $TOKEN | jwt decode -
  # Should show:
  # {
  #   "username": "admin",
  #   "role": "administrator",
  #   "iat": <timestamp>,
  #   "exp": <timestamp>
  # }
  ```

### Non-Functional Requirements

- [ ] **Performance: Token generation < 50ms**
  ```bash
  # Benchmark with autocannon
  npx autocannon -c 10 -d 10 \
    -m POST \
    -H "Content-Type: application/json" \
    -b '{"username":"admin","password":"secure123"}' \
    http://localhost:3000/login
  # Latency p99 should be < 50ms
  ```

- [ ] **Performance: Token verification < 10ms**
  ```bash
  TOKEN="<your-token>"
  npx autocannon -c 100 -d 30 \
    -H "Authorization: Bearer $TOKEN" \
    http://localhost:3000/protected
  # Latency p99 should be < 10ms
  ```

- [ ] **Security: No JWT secrets in source code or logs**
  ```bash
  # Check source code
  grep -r "JWT_SECRET" src/ --exclude=".env.example"
  # Should return no results
  
  # Check logs
  grep -i "secret" logs/app.log
  # Should not contain actual secret values
  ```

- [ ] **Security: Tokens expire after configured time**
  ```bash
  # Generate token
  TOKEN=$(curl -s -X POST http://localhost:3000/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"secure123"}' \
    | jq -r '.token')
  
  # Wait for expiration (if expiresIn: '1m' for testing)
  sleep 61
  
  # Try to use expired token
  curl -i http://localhost:3000/protected \
    -H "Authorization: Bearer $TOKEN"
  # Should return 401 with "jwt expired" message
  ```

### Security Validation

- [ ] **Invalid tokens are rejected with 401**
  ```bash
  curl -i http://localhost:3000/protected \
    -H "Authorization: Bearer invalid.token.here"
  # Should return 401 Unauthorized
  ```

- [ ] **Expired tokens are rejected**
  ```bash
  # Use token from previous test (expired)
  curl -i http://localhost:3000/protected \
    -H "Authorization: Bearer $EXPIRED_TOKEN"
  # Should return 401 with TOKEN_EXPIRED code
  ```

- [ ] **Modified tokens are rejected (signature validation)**
  ```bash
  # Modify token payload (changes signature)
  TAMPERED_TOKEN=$(echo $TOKEN | sed 's/admin/hacker/g')
  curl -i http://localhost:3000/protected \
    -H "Authorization: Bearer $TAMPERED_TOKEN"
  # Should return 401 with "invalid signature"
  ```

- [ ] **Missing Authorization header is rejected**
  ```bash
  curl -i http://localhost:3000/protected
  # Should return 401 with helpful error message
  ```

### Code Quality

- [ ] **Unit tests pass with >80% coverage**
  ```bash
  npm test
  npm run coverage
  # Coverage report should show >80% for auth module
  ```

- [ ] **Linting passes with no errors**
  ```bash
  npm run lint
  # Should exit with code 0
  ```

- [ ] **TypeScript type checking passes**
  ```bash
  npm run type-check
  # OR
  npx tsc --noEmit
  # Should have no type errors
  ```

- [ ] **No credentials in logs**
  ```bash
  # Start server and make requests
  grep -E "(password|secret|token)" logs/app.log
  # Should not contain actual secrets or passwords
  ```

### Production Readiness

- [ ] **Logging configured with structured JSON**
  ```javascript
  // Verify log format
  fastify.log.info({ event: 'test' });
  // Should output JSON: {"level":30,"time":...,"event":"test"}
  ```

- [ ] **Monitoring endpoints available**
  ```bash
  # Health check
  curl http://localhost:3000/health
  # Should return 200 OK
  
  # Metrics (if using Prometheus)
  curl http://localhost:3000/metrics
  # Should return Prometheus format
  ```

- [ ] **Error tracking configured**
  ```javascript
  // Verify Sentry or similar is configured
  console.log('Error tracking:', !!fastify.Sentry);
  ```

- [ ] **Rate limiting enabled on auth endpoints**
  ```bash
  # Exceed rate limit
  for i in {1..10}; do
    curl -X POST http://localhost:3000/login \
      -H "Content-Type: application/json" \
      -d '{"username":"admin","password":"wrong"}'
  done
  # Should start returning 429 after threshold
  ```

### Load Testing

**Validation Commands:**
```bash
# Install autocannon
npm install -g autocannon

# Test login endpoint
autocannon -c 100 -d 30 \
  -m POST \
  -H "Content-Type: application/json" \
  -b '{"username":"admin","password":"secure123"}' \
  http://localhost:3000/login

# Expected: >500 req/s, latency p99 <100ms

# Test protected endpoint
TOKEN="<your-token>"
autocannon -c 100 -d 30 \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/protected

# Expected: >1000 req/s, latency p99 <50ms
```

---

## References

### Official Documentation
- [@fastify/jwt Plugin Documentation](https://github.com/fastify/fastify-jwt)
- [Fastify Official Documentation](https://www.fastify.io/docs/latest/)
- [JWT.io - JSON Web Token Introduction](https://jwt.io/introduction)
- [RFC 7519 - JSON Web Token (JWT) Specification](https://datatracker.ietf.org/doc/html/rfc7519)

### Additional Reading
- [OWASP JWT Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [JWT Best Practices](https://curity.io/resources/learn/jwt-best-practices/)
- [Fastify Authentication Strategies](https://www.fastify.io/docs/latest/Guides/Getting-Started/#authentication)

### Related Skills
- [fastify-cors-configuration](../fastify-cors-configuration/SKILL.md) - Configure CORS for auth endpoints
- [fastify-rate-limiting](../fastify-rate-limiting/SKILL.md) - Prevent brute force attacks
- [jwt-security-best-practices](../jwt-security-best-practices/SKILL.md) - General JWT security
- [fastify-error-handling](../fastify-error-handling/SKILL.md) - Handle errors properly
- [nodejs-environment-variables](../nodejs-environment-variables/SKILL.md) - Manage secrets

### Extended Documentation
- [Detailed JWT Reference](references/REFERENCE.md) - Deep technical details
- [Security Best Practices](references/SECURITY.md) - Comprehensive security guide
- [Migration Guide](references/MIGRATION.md) - Migrate from other auth methods

### Helper Resources
- [Test JWT Script](scripts/test-jwt.sh) - Automated testing
- [Generate Secret Script](scripts/generate-secret.js) - Create secure secrets
- [Environment Template](assets/.env.example) - Environment variables
- [Auth Configuration](assets/templates/auth.config.js) - Config template

### Community Resources
- [Fastify Discord](https://discord.gg/fastify) - Community support
- [GitHub Discussions](https://github.com/fastify/fastify/discussions) - Q&A
- [Stack Overflow - Fastify](https://stackoverflow.com/questions/tagged/fastify)
```

---

## references/ Directory Examples

### references/REFERENCE.md

```markdown
# Fastify JWT Authentication - Technical Reference

## JWT Token Structure

A JWT consists of three Base64URL-encoded parts separated by dots:

```
header.payload.signature
```

### Header

Contains algorithm and token type:

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

### Payload

Contains claims (user data):

```json
{
  "username": "admin",
  "role": "administrator",
  "userId": 123,
  "iat": 1705150000,
  "exp": 1705153600
}
```

### Signature

HMAC-SHA256 hash of:
```
HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  secret
)
```

## Plugin Configuration

### Full Configuration Options

```javascript
await fastify.register(jwt, {
  // Required
  secret: 'your-secret-key',
  
  // Optional
  decode: {
    complete: false  // Return full token object
  },
  
  sign: {
    algorithm: 'HS256',
    expiresIn: '1h',
    notBefore: '0s',
    audience: 'api.example.com',
    issuer: 'auth.example.com',
    subject: 'user-id'
  },
  
  verify: {
    algorithms: ['HS256'],
    maxAge: '2h',
    audience: 'api.example.com',
    issuer: 'auth.example.com',
    subject: 'user-id',
    clockTolerance: 30  // seconds
  },
  
  cookie: {
    cookieName: 'token',
    signed: false
  },
  
  // Multiple secrets for rotation
  secret: {
    private: 'new-secret',
    public: ['new-secret', 'old-secret']
  },
  
  // Namespacing
  namespace: 'security',
  jwtSign: 'securitySign',
  jwtVerify: 'securityVerify',
  jwtDecode: 'securityDecode'
});
```

## Advanced Patterns

### Multi-Tenant JWT

```javascript
// Different secrets per tenant
const tenantSecrets = {
  'tenant1': 'secret1',
  'tenant2': 'secret2'
};

fastify.decorateRequest('tenant', null);

fastify.addHook('onRequest', async (request, reply) => {
  const tenantId = request.headers['x-tenant-id'];
  request.tenant = tenantId;
});

fastify.decorate('authenticate', async function(request, reply) {
  const tenantId = request.tenant;
  const secret = tenantSecrets[tenantId];
  
  if (!secret) {
    return reply.code(400).send({ error: 'Invalid tenant' });
  }
  
  try {
    const token = request.headers.authorization?.replace('Bearer ', '');
    const decoded = fastify.jwt.verify(token, { secret });
    request.user = decoded;
  } catch (err) {
    reply.code(401).send({ error: 'Invalid token' });
  }
});
```

### Token Revocation with Redis

```javascript
import Redis from 'ioredis';
const redis = new Redis();

// Revoke token on logout
fastify.post('/logout', {
  onRequest: [fastify.authenticate]
}, async (request, reply) => {
  const token = request.headers.authorization.replace('Bearer ', '');
  const { exp, jti } = request.user;
  
  // Store revoked token until expiration
  const ttl = exp - Math.floor(Date.now() / 1000);
  await redis.setex(`revoked:${jti}`, ttl, '1');
  
  return { message: 'Logged out' };
});

// Check revocation on protected routes
fastify.decorate('authenticate', async function(request, reply) {
  await request.jwtVerify();
  
  const isRevoked = await redis.exists(`revoked:${request.user.jti}`);
  if (isRevoked) {
    return reply.code(401).send({ error: 'Token revoked' });
  }
});
```

## Performance Optimization

### Token Caching

```javascript
import LRU from 'lru-cache';

const tokenCache = new LRU({
  max: 1000,
  ttl: 1000 * 60 * 5  // 5 minutes
});

fastify.decorate('authenticate', async function(request, reply) {
  const token = request.headers.authorization?.replace('Bearer ', '');
  
  // Check cache first
  let decoded = tokenCache.get(token);
  
  if (!decoded) {
    try {
      decoded = await request.jwtVerify();
      tokenCache.set(token, decoded);
    } catch (err) {
      return reply.code(401).send({ error: err.message });
    }
  }
  
  request.user = decoded;
});
```

## Security Considerations

### Preventing Common Attacks

**1. Algorithm Confusion Attack:**
```javascript
// Always specify allowed algorithms
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  verify: {
    algorithms: ['HS256']  // Whitelist only
  }
});
```

**2. Weak Secrets:**
```javascript
// Generate strong secret
const crypto = require('crypto');
const secret = crypto.randomBytes(32).toString('hex');
// Output: 64-character hex string
```

**3. Token Sidejacking:**
```javascript
// Bind token to client
fastify.post('/login', async (request, reply) => {
  const token = fastify.jwt.sign({
    username: user.username,
    fingerprint: hashFingerprint(request)
  });
  
  return { token };
});

function hashFingerprint(request) {
  const components = [
    request.headers['user-agent'],
    request.ip
  ].join('|');
  
  return crypto.createHash('sha256').update(components).digest('hex');
}
```

## Debugging

### Enable Debug Logging

```bash
# Enable Fastify debug logs
DEBUG=fastify:* node server.js

# Enable JWT-specific logs
DEBUG=fastify-jwt:* node server.js
```

### Decode Token Without Verification

```javascript
// Useful for debugging
const token = 'eyJhbGci...';
const decoded = fastify.jwt.decode(token, { complete: true });

console.log('Header:', decoded.header);
console.log('Payload:', decoded.payload);
console.log('Signature:', decoded.signature);
```

### Verify Token Manually

```bash
# Use jwt-cli tool
npm install -g jwt-cli

# Decode token
jwt decode eyJhbGci...

# Verify token
jwt verify eyJhbGci... --secret="your-secret"
```
```

### references/SECURITY.md

```markdown
# JWT Security Best Practices

## Secret Management

### Generate Secure Secrets

```bash
# Use cryptographically secure random generation
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or use OpenSSL
openssl rand -hex 32

# Or use a password manager
# Minimum 256 bits (32 bytes) for HS256
```

### Store Secrets Securely

**Development:**
```bash
# Use .env file (never commit)
echo "JWT_SECRET=$(openssl rand -hex 32)" >> .env
echo ".env" >> .gitignore
```

**Production:**
```bash
# Use secret management service
# AWS Secrets Manager
aws secretsmanager create-secret \
  --name jwt-secret \
  --secret-string $(openssl rand -hex 32)

# HashiCorp Vault
vault kv put secret/jwt-secret value=$(openssl rand -hex 32)

# Kubernetes Secrets
kubectl create secret generic jwt-secret \
  --from-literal=JWT_SECRET=$(openssl rand -hex 32)
```

## Token Expiration Strategy

### Access Token Lifetime

- **High Security**: 5-15 minutes
- **Standard**: 15 minutes - 1 hour
- **Low Security/Public**: 1-4 hours
- **Never**: > 24 hours

### Refresh Token Lifetime

- **Web Apps**: 7-30 days
- **Mobile Apps**: 30-90 days
- **High Security**: 24 hours
- **Public Kiosks**: Not recommended

## HTTPS Requirements

```javascript
// Enforce HTTPS in production
if (process.env.NODE_ENV === 'production') {
  fastify.addHook('onRequest', async (request, reply) => {
    if (!request.headers['x-forwarded-proto']?.includes('https')) {
      return reply.redirect(301, `https://${request.hostname}${request.url}`);
    }
  });
}
```

## Content Security Policy

```javascript
import helmet from '@fastify/helmet';

await fastify.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
});
```

## Rate Limiting

### Login Endpoint

```javascript
fastify.post('/login', {
  config: {
    rateLimit: {
      max: 5,
      timeWindow: '15 minutes',
      ban: 3,
      banDuration: '1 hour'
    }
  }
}, handler);
```

### Protected Endpoints

```javascript
await fastify.register(rateLimit, {
  global: true,
  max: 100,
  timeWindow: '1 minute',
  allowList: ['127.0.0.1'],
  redis: redisClient  // For distributed systems
});
```

## Input Validation

```javascript
// Validate JWT claims
fastify.decorate('authenticate', async function(request, reply) {
  await request.jwtVerify();
  
  const { username, role, exp } = request.user;
  
  // Validate types
  if (typeof username !== 'string' || username.length < 3) {
    throw new Error('Invalid username claim');
  }
  
  // Validate enums
  const validRoles = ['user', 'admin', 'moderator'];
  if (!validRoles.includes(role)) {
    throw new Error('Invalid role claim');
  }
  
  // Check expiration
  if (Date.now() >= exp * 1000) {
    throw new Error('Token expired');
  }
});
```

## Audit Logging

```javascript
// Log all authentication events
fastify.addHook('onRequest', async (request, reply) => {
  if (request.url.startsWith('/auth')) {
    request.log.info({
      event: 'auth_attempt',
      path: request.url,
      method: request.method,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
      timestamp: new Date().toISOString()
    });
  }
});

// Log auth failures
fastify.addHook('onError', async (request, reply, error) => {
  if (error.statusCode === 401) {
    request.log.warn({
      event: 'auth_failure',
      path: request.url,
      error: error.message,
      ip: request.ip,
      timestamp: new Date().toISOString()
    });
  }
});
```

## Token Binding

```javascript
// Bind token to device/browser
function createDeviceFingerprint(request) {
  const components = [
    request.headers['user-agent'],
    request.headers['accept-language'],
    request.ip
  ];
  
  return crypto
    .createHash('sha256')
    .update(components.join('|'))
    .digest('hex');
}

// On login
const fingerprint = createDeviceFingerprint(request);
const token = fastify.jwt.sign({
  userId: user.id,
  fingerprint: fingerprint
});

// On verification
fastify.decorate('authenticate', async function(request, reply) {
  await request.jwtVerify();
  
  const currentFingerprint = createDeviceFingerprint(request);
  if (request.user.fingerprint !== currentFingerprint) {
    throw new Error('Token bound to different device');
  }
});
```
```

---

## scripts/ Directory Examples

### scripts/test-jwt.sh

```bash
#!/bin/bash

# Test JWT authentication flow
# Usage: ./scripts/test-jwt.sh

set -e

API_URL="${API_URL:-http://localhost:3000}"
USERNAME="${USERNAME:-admin}"
PASSWORD="${PASSWORD:-secure123}"

echo "Testing JWT Authentication Flow"
echo "================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test 1: Login
echo "Test 1: Login endpoint"
echo "----------------------"
RESPONSE=$(curl -s -X POST "$API_URL/login" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")

TOKEN=$(echo $RESPONSE | jq -r '.token')

if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
  echo -e "${RED}✗ Failed to get token${NC}"
  echo "Response: $RESPONSE"
  exit 1
fi

echo -e "${GREEN}✓ Token received${NC}"
echo "Token: $TOKEN"
echo ""

# Test 2: Access protected endpoint without token
echo "Test 2: Protected endpoint without token"
echo "----------------------------------------"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/protected")

if [ "$STATUS" == "401" ]; then
  echo -e "${GREEN}✓ Correctly rejected (401)${NC}"
else
  echo -e "${RED}✗ Expected 401, got $STATUS${NC}"
  exit 1
fi
echo ""

# Test 3: Access protected endpoint with token
echo "Test 3: Protected endpoint with valid token"
echo "------------------------------------------"
RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" "$API_URL/protected")
STATUS=$?

if [ $STATUS -eq 0 ]; then
  echo -e "${GREEN}✓ Access granted${NC}"
  echo "Response: $RESPONSE"
else
  echo -e "${RED}✗ Failed to access protected endpoint${NC}"
  exit 1
fi
echo ""

# Test 4: Invalid token
echo "Test 4: Invalid token"
echo "--------------------"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
  -H "Authorization: Bearer invalid.token.here" \
  "$API_URL/protected")

if [ "$STATUS" == "401" ]; then
  echo -e "${GREEN}✓ Correctly rejected invalid token (401)${NC}"
else
  echo -e "${RED}✗ Expected 401, got $STATUS${NC}"
  exit 1
fi
echo ""

# Test 5: Malformed Authorization header
echo "Test 5: Malformed Authorization header"
echo "--------------------------------------"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
  -H "Authorization: $TOKEN" \
  "$API_URL/protected")

if [ "$STATUS" == "401" ]; then
  echo -e "${GREEN}✓ Correctly rejected malformed header (401)${NC}"
else
  echo -e "${RED}✗ Expected 401, got $STATUS${NC}"
  exit 1
fi
echo ""

echo "================================"
echo -e "${GREEN}All tests passed!${NC}"
```

### scripts/generate-secret.js

```javascript
#!/usr/bin/env node

/**
 * Generate secure JWT secret
 * Usage: node scripts/generate-secret.js [length]
 */

const crypto = require('crypto');

// Default to 32 bytes (256 bits) for HS256
const length = parseInt(process.argv[2]) || 32;

if (length < 16) {
  console.error('Error: Secret length must be at least 16 bytes');
  process.exit(1);
}

// Generate random bytes
const secret = crypto.randomBytes(length).toString('hex');

console.log('Generated JWT Secret:');
console.log('=====================');
console.log(secret);
console.log('');
console.log('Length:', length, 'bytes (', length * 8, 'bits)');
console.log('');
console.log('Add to .env file:');
console.log(`JWT_SECRET=${secret}`);
console.log('');
console.log('IMPORTANT: Keep this secret secure!');
console.log('- Never commit to version control');
console.log('- Store in environment variables or secret manager');
console.log('- Rotate regularly (every 90 days recommended)');
```

---

## assets/ Directory Examples

### assets/.env.example

```bash
# JWT Configuration
JWT_SECRET=generate-with-scripts-generate-secret-js
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=generate-different-secret-for-refresh
JWT_REFRESH_EXPIRES_IN=7d

# Server Configuration
PORT=3000
NODE_ENV=development
HOST=0.0.0.0

# Database (if using token revocation)
REDIS_URL=redis://localhost:6379
DATABASE_URL=postgresql://user:pass@localhost:5432/myapp

# Logging
LOG_LEVEL=info

# CORS (if needed)
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=60000

# Security
HTTPS_ENABLED=false
FORCE_HTTPS=false
```

### assets/templates/auth.config.js

```javascript
/**
 * JWT Authentication Configuration
 * 
 * This file contains all JWT-related configuration
 * Load in your server with: import authConfig from './auth.config.js'
 */

export default {
  // JWT Secret (load from environment)
  secret: process.env.JWT_SECRET,
  
  // Access Token Configuration
  accessToken: {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    algorithm: 'HS256',
    issuer: 'auth.example.com',
    audience: 'api.example.com'
  },
  
  // Refresh Token Configuration
  refreshToken: {
    secret: process.env.JWT_REFRESH_SECRET,
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    algorithm: 'HS256'
  },
  
  // Verification Options
  verify: {
    algorithms: ['HS256'],
    clockTolerance: 30, // Allow 30 seconds clock drift
    ignoreExpiration: false,
    ignoreNotBefore: false
  },
  
  // Cookie Configuration (if using cookies)
  cookie: {
    name: 'auth_token',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 3600000 // 1 hour in milliseconds
  },
  
  // Rate Limiting
  rateLimit: {
    login: {
      max: 5,
      window: '15m',
      ban: 3,
      banDuration: '1h'
    },
    protected: {
      max: 100,
      window: '1m'
    }
  },
  
  // Token Revocation (if using Redis)
  revocation: {
    enabled: process.env.ENABLE_TOKEN_REVOCATION === 'true',
    redis: {
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      keyPrefix: 'revoked:'
    }
  },
  
  // Logging
  logging: {
    authEvents: true,
    failedAttempts: true,
    tokenGeneration: false  // Don't log token values
  }
};

// Validation
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}
```

---

## Quality Validation Checklist

Use this checklist to verify your Agent Skill is complete, well-documented, and follows the open standard.

### Structure Validation

- [ ] **SKILL.md exists at skill root**
  ```bash
  ls -la .agent/skills/your-skill/SKILL.md
  # File should exist
  ```

- [ ] **YAML frontmatter is valid**
  ```bash
  head -20 .agent/skills/your-skill/SKILL.md
  # Should start with --- and contain name, description
  ```

- [ ] **Required frontmatter fields present**
  - `name`: Lowercase with hyphens (e.g., `fastify-jwt-authentication`)
  - `description`: 50-200 words explaining what, how, and when to use
  - `license`: Valid SPDX identifier (e.g., `Apache-2.0`, `MIT`)
  - `compatibility`: Target AI agent and requirements

### Content Validation

- [ ] **"When to use this skill" section exists**
  - Primary use cases listed
  - Trigger keywords included
  - Related skills referenced
  - "When NOT to use" scenarios

- [ ] **Prerequisites section complete**
  - Required tools with versions
  - Required packages with install commands
  - Environment requirements
  - Prior knowledge assumptions
  - Setup steps with verification

- [ ] **Instructions section has numbered steps**
  - Each step has clear title
  - Code examples with comments
  - Expected output shown
  - "Why this step" explanation

- [ ] **Examples section has 2+ real-world examples**
  - Complete, runnable code
  - Scenario description
  - Test commands
  - Expected results
  - Explanation of key concepts

- [ ] **Edge Cases section covers common issues**
  - Symptoms described
  - Error messages shown
  - Handling strategies provided
  - Prevention tips included

- [ ] **Troubleshooting section addresses errors**
  - Symptom with error message
  - Possible causes listed
  - Diagnostic steps provided
  - Solution with code
  - Verification commands

- [ ] **Best Practices section has 3+ recommendations**
  - Each practice explains "Why" and "How"
  - Good vs bad code examples
  - Production impact noted

- [ ] **Success Criteria section is testable**
  - Functional requirements with verification commands
  - Non-functional requirements with benchmarks
  - Security validation steps

- [ ] **References section includes official docs**
  - Official documentation links
  - Related skills links
  - Community resources

### Supporting Files Validation

- [ ] **scripts/ directory (if present)**
  - Scripts are executable (`chmod +x`)
  - Scripts have usage comments
  - Scripts handle errors properly

- [ ] **references/ directory (if present)**
  - REFERENCE.md has deep technical details
  - Files are linked from main SKILL.md

- [ ] **assets/ directory (if present)**
  - Templates are complete and commented
  - Diagrams are clear and relevant
  - .env.example has all variables

### Code Quality Validation

- [ ] **Code examples are complete and runnable**
  ```bash
  # Test code examples compile/run
  node --check your-example.js
  ```

- [ ] **No placeholder or TODO comments in examples**
  ```bash
  grep -r "TODO\|FIXME\|placeholder" .agent/skills/your-skill/
  # Should return minimal results
  ```

- [ ] **Consistent formatting throughout**
  - Code blocks have language specified
  - Proper indentation in examples
  - Headers follow hierarchy (##, ###, ####)

### Documentation Quality

- [ ] **Language is clear and actionable**
  - Active voice preferred
  - Imperative mood for instructions
  - Technical terms explained

- [ ] **Examples match latest versions**
  - Package versions are current
  - API patterns are current
  - Deprecated methods avoided

- [ ] **Links are valid**
  ```bash
  # Check for broken links
  grep -r "https://" .agent/skills/your-skill/ | xargs -I {} curl -s -o /dev/null -w "%{http_code} {}\n" {}
  ```

### Skill-Specific Validation

- [ ] **Trigger keywords cover common phrasings**
  - Technical terms
  - Common synonyms
  - Question patterns

- [ ] **Cross-references to related skills are accurate**
  - Linked skills exist
  - Recommendations are relevant

- [ ] **Security considerations documented**
  - Sensitive data handling
  - Secret management
  - Input validation

### Final Review

- [ ] **Read through as if new to the topic**
  - Instructions make sense without prior knowledge
  - All jargon is explained
  - Flow is logical

- [ ] **Test end-to-end**
  - Follow instructions from scratch
  - Verify all code works
  - Confirm expected outputs match

- [ ] **Peer review completed**
  - Another developer reviewed
  - Feedback incorporated

---

## Skill Template Generator

Use this command to generate a new skill skeleton:

```bash
#!/bin/bash
# generate-skill.sh - Create new Agent Skill structure

SKILL_NAME=$1

if [ -z "$SKILL_NAME" ]; then
  echo "Usage: ./generate-skill.sh skill-name"
  exit 1
fi

mkdir -p ".agent/skills/$SKILL_NAME"/{scripts,references,assets/{diagrams,templates}}

cat > ".agent/skills/$SKILL_NAME/SKILL.md" << 'EOF'
---
name: SKILL_NAME_PLACEHOLDER
description: Brief description of what this skill does, how it works, and when to use it. Include key technologies and primary use cases.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires [tools/versions].
metadata:
  author: your-name
  version: "1.0.0"
  framework: framework-name
  category: backend|frontend|devops|database|security
  runtime: nodejs|python|go|rust
  platform: multi|linux|macos|windows
  tags: [tag1, tag2, tag3]
allowed-tools: Bash(*) Read Write
---

# Skill Title

## When to use this skill

Use this skill when...

**Primary Use Cases:**
- Use case 1
- Use case 2

**Trigger Keywords**: 
keyword1, keyword2, keyword3

**When NOT to use**:
- Scenario 1
- Scenario 2

**Related Skills**:
- `related-skill-1` - Description
- `related-skill-2` - Description

---

## Prerequisites

### Required Tools
- **Tool 1** (version X.X.X or higher)

### Required Packages

```bash
npm install package1 package2
```

### Setup Steps

1. **Step 1**:
   ```bash
   command here
   ```

---

## Instructions

### Step 1: Title

Description of what this step does.

```javascript
// Code example
```

**Expected Output:**
```
Output here
```

**Why this step**: Explanation

---

## Examples

### Example 1: Title

**Scenario**: Description

**Complete Code:**
```javascript
// Complete example
```

**Test Flow:**
```bash
# Test commands
```

---

## Edge Cases

### Case 1: Title

**Scenario**: Description
**Symptoms**: What happens
**Handling Strategy**: How to handle

---

## Troubleshooting

### Issue 1: Error Message

**Symptom**: Description
**Possible Causes**: List
**Solution**: Code and steps

---

## Best Practices

### 1. Practice Title

**Why**: Explanation
**How**: Code example

---

## Success Criteria

- [ ] Criterion 1
- [ ] Criterion 2

---

## References

- [Official Documentation](url)
EOF

# Replace placeholder with actual skill name
sed -i "s/SKILL_NAME_PLACEHOLDER/$SKILL_NAME/g" ".agent/skills/$SKILL_NAME/SKILL.md"

echo "Created skill skeleton at .agent/skills/$SKILL_NAME/"
echo "Edit SKILL.md to complete your skill documentation."
```

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-01-15 | Initial release with complete examples |

---

## Contributing

To contribute improvements to this output format guide:

1. Fork the repository
2. Create a feature branch
3. Add your examples or improvements
4. Submit a pull request

Please ensure all examples are:
- Complete and runnable
- Well-documented
- Following the established patterns
- Tested before submission

---

**End of OUTPUT FORMAT GUIDE**