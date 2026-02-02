---
name: oauth-pkce-flow
description: Implement OAuth 2.0 authorization with PKCE for secure public client authentication. Covers code verifier generation, authorization flow, and token exchange. Use when building SPAs, mobile apps, or desktop apps requiring OAuth.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [oauth, pkce, authorization, security, spa-auth]
allowed-tools: Bash(npm:*) Read Write
---

# OAuth 2.0 with PKCE

## When to use this skill

Use this skill when implementing OAuth 2.0 authorization code flow with PKCE for public clients.

**Primary Use Cases:**
- Single Page Applications (SPAs) OAuth
- Mobile application authentication
- Desktop application OAuth
- Any public client without secure secret storage

**Trigger Keywords**: OAuth PKCE, code_challenge, code_verifier, authorization code, OAuth SPA, public client OAuth

**Related Skills**: `jwt-implementation`, `auth-provider-selection`, `clerk-integration`

**When NOT to use**: Server-side OAuth (use standard authorization code flow), when using managed auth

---

## Prerequisites

```bash
npm install oauth4webapi
# Or manual implementation without dependencies
```

---

## Instructions

### Step 1: Generate PKCE Parameters

```typescript
// lib/oauth/pkce.ts
export async function generatePKCE() {
  // Generate random code verifier
  const verifier = generateRandomString(128);
  
  // Create code challenge from verifier
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const challenge = base64URLEncode(digest);
  
  return { verifier, challenge };
}

function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => chars[byte % chars.length]).join('');
}

function base64URLEncode(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
```

### Step 2: Initiate Authorization

```typescript
// lib/oauth/authorize.ts
interface OAuthConfig {
  clientId: string;
  authorizationEndpoint: string;
  redirectUri: string;
  scopes: string[];
}

export async function startOAuthFlow(config: OAuthConfig): Promise<{
  url: string;
  state: string;
  verifier: string;
}> {
  const { verifier, challenge } = await generatePKCE();
  const state = generateRandomString(32);
  
  // Store verifier and state securely (sessionStorage for SPAs)
  sessionStorage.setItem('oauth_verifier', verifier);
  sessionStorage.setItem('oauth_state', state);
  
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scopes.join(' '),
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  
  return {
    url: `${config.authorizationEndpoint}?${params}`,
    state,
    verifier,
  };
}
```

### Step 3: Handle Callback

```typescript
// lib/oauth/callback.ts
interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
}

export async function handleOAuthCallback(
  code: string,
  state: string,
  tokenEndpoint: string,
  clientId: string,
  redirectUri: string
): Promise<TokenResponse> {
  // Verify state
  const storedState = sessionStorage.getItem('oauth_state');
  if (state !== storedState) {
    throw new Error('State mismatch - possible CSRF attack');
  }
  
  // Get stored verifier
  const verifier = sessionStorage.getItem('oauth_verifier');
  if (!verifier) {
    throw new Error('Missing code verifier');
  }
  
  // Exchange code for tokens
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      code_verifier: verifier,
    }),
  });
  
  if (!response.ok) {
    throw new Error('Token exchange failed');
  }
  
  // Clean up
  sessionStorage.removeItem('oauth_verifier');
  sessionStorage.removeItem('oauth_state');
  
  return response.json();
}
```

### Step 4: Complete Flow Example

```typescript
// React hook for OAuth flow
export function useOAuth(config: OAuthConfig) {
  const login = async () => {
    const { url } = await startOAuthFlow(config);
    window.location.href = url;
  };
  
  const handleCallback = async () => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    
    if (!code || !state) {
      throw new Error('Missing OAuth parameters');
    }
    
    const tokens = await handleOAuthCallback(
      code,
      state,
      config.tokenEndpoint,
      config.clientId,
      config.redirectUri
    );
    
    // Store tokens securely
    localStorage.setItem('access_token', tokens.access_token);
    if (tokens.refresh_token) {
      localStorage.setItem('refresh_token', tokens.refresh_token);
    }
    
    return tokens;
  };
  
  return { login, handleCallback };
}
```

---

## Examples

### Example 1: Google OAuth with PKCE

```typescript
const googleConfig = {
  clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  redirectUri: 'http://localhost:3000/auth/callback',
  scopes: ['openid', 'profile', 'email'],
};
```

### Example 2: Callback Page

```typescript
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CallbackPage() {
  const router = useRouter();
  
  useEffect(() => {
    handleOAuthCallback().then(() => {
      router.push('/dashboard');
    }).catch(console.error);
  }, []);
  
  return <div>Completing sign-in...</div>;
}
```

---

## Best Practices

1. **Always Use PKCE**: Required for SPAs and mobile apps
2. **Validate State Parameter**: Prevents CSRF attacks
3. **Use S256 Method**: SHA-256 is more secure than plain

---

## Success Criteria

- [ ] PKCE parameters generated correctly
- [ ] State parameter validated on callback
- [ ] Token exchange succeeds
- [ ] Tokens stored securely

---

## References

- [OAuth 2.0 for Browser-Based Apps](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-browser-based-apps)
- [PKCE RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)
