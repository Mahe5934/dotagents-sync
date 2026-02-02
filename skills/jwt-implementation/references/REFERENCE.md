# JWT Implementation Reference

## Token Structure

```
Header.Payload.Signature

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.     // Header
eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4iLCJpYXQiOjE1MTYyMzkwMjJ9.     // Payload
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c     // Signature
```

## Claims Reference

### Registered Claims
- `iss` (issuer) - Token issuer
- `sub` (subject) - Token subject (usually user ID)
- `aud` (audience) - Intended recipient
- `exp` (expiration) - Expiration timestamp
- `nbf` (not before) - Token not valid before
- `iat` (issued at) - Issue timestamp
- `jti` (JWT ID) - Unique identifier

## Token Revocation Strategies

### Blacklist Pattern

```typescript
const revokedTokens = new Set<string>();

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, SECRET);
  
  if (revokedTokens.has(payload.jti as string)) {
    throw new Error('Token revoked');
  }
  
  return payload;
}

export function revokeToken(jti: string) {
  revokedTokens.add(jti);
}
```

### Short-Lived with Refresh

```typescript
// Access token: 15 minutes
// Refresh token: 7 days with rotation
// On each refresh, invalidate old refresh token
```

## Algorithm Security

```typescript
// Always specify algorithm explicitly
await jwtVerify(token, SECRET, {
  algorithms: ['HS256'], // Prevent algorithm confusion attacks
});

// For asymmetric keys
await jwtVerify(token, publicKey, {
  algorithms: ['RS256', 'ES256'],
});
```
