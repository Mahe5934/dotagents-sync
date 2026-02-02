# CSRF Protection Reference

## Token Patterns

### Synchronizer Token
Server generates token, stores in session, validates on request.

### Double Submit Cookie
Token in cookie AND header/body. Server compares both.

### Encrypted Token
Token contains user ID + timestamp, encrypted. No server storage needed.

## SameSite Cookie Values

| Value | Protection | Use Case |
|-------|------------|----------|
| Strict | High | Bank, sensitive apps |
| Lax | Medium | General apps (default) |
| None | Low | Cross-site embeds (requires Secure) |

## Framework-Specific

### Express with csurf (deprecated but common)
```typescript
import csurf from 'csurf';
app.use(csurf({ cookie: true }));
```

### Fastify
```typescript
import csrfProtection from '@fastify/csrf-protection';
await fastify.register(csrfProtection);
```

## API-Only Apps
For pure APIs using JWTs (no cookies):
- CSRF protection is typically NOT needed
- JWT in Authorization header is not sent automatically
- But if using cookies for JWT, still need CSRF protection
