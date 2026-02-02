# OAuth PKCE Reference

## State Parameter

```typescript
// State serves dual purpose:
// 1. CSRF protection
// 2. Session correlation (optional data encoded)

function createState(data?: object): string {
  const random = generateRandomString(16);
  if (data) {
    return `${random}:${btoa(JSON.stringify(data))}`;
  }
  return random;
}

function parseState(state: string): { returnTo?: string } {
  const parts = state.split(':');
  if (parts.length > 1) {
    return JSON.parse(atob(parts[1]));
  }
  return {};
}
```

## Token Storage Best Practices

### Browser Storage Options

```typescript
// Access Token: Memory (most secure for SPAs)
let accessToken: string | null = null;

// Refresh Token: HttpOnly Cookie (backend sets this)
// Or: Encrypted localStorage with short expiry

// NEVER: Plain localStorage for sensitive tokens in high-security apps
```

### Cookie-Based Pattern

```typescript
// Backend sets HttpOnly refresh token
response.headers.set('Set-Cookie', 
  `refresh_token=${token}; HttpOnly; Secure; SameSite=Strict; Path=/api/auth; Max-Age=${7*24*60*60}`
);
```

## Error Handling

```typescript
const oauthErrors = {
  'invalid_request': 'Malformed request',
  'unauthorized_client': 'Client not authorized',
  'access_denied': 'User denied access',
  'unsupported_response_type': 'Invalid response_type',
  'invalid_scope': 'Invalid scope',
  'server_error': 'Authorization server error',
  'temporarily_unavailable': 'Try again later',
};
```
