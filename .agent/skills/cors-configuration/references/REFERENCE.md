# CORS Configuration Reference

## Headers Reference

| Header | Purpose |
|--------|---------|
| Access-Control-Allow-Origin | Allowed origins |
| Access-Control-Allow-Methods | Allowed HTTP methods |
| Access-Control-Allow-Headers | Allowed request headers |
| Access-Control-Allow-Credentials | Allow cookies/auth |
| Access-Control-Max-Age | Preflight cache time |
| Access-Control-Expose-Headers | Headers client can read |

## Common Issues

### Credentials with Wildcard Origin
```typescript
// INVALID - browsers reject this
{
  origin: '*',
  credentials: true, // Cannot use with *
}

// VALID
{
  origin: 'https://myapp.com',
  credentials: true,
}
```

### Missing Preflight
```typescript
// Non-simple request triggers preflight:
// - Methods other than GET, HEAD, POST
// - Custom headers like Authorization
// - Content-Type other than form-data, text/plain, application/x-www-form-urlencoded

// Make sure OPTIONS handler exists
app.options('*', cors(corsOptions));
```

## Vercel Edge Config

```typescript
// vercel.json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "https://myapp.com" },
        { "key": "Access-Control-Allow-Methods", "value": "GET, POST, PUT, DELETE, OPTIONS" }
      ]
    }
  ]
}
```
