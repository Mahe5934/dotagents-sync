# XSS Protection Reference

## Attack Types

### Reflected XSS
User input reflected in response without encoding.
```html
<!-- URL: /search?q=<script>alert(1)</script> -->
<p>Results for: <script>alert(1)</script></p>
```

### Stored XSS
Malicious script stored in database, served to all users.

### DOM-based XSS
Client-side JavaScript writes untrusted data to DOM.
```javascript
// DANGEROUS
document.innerHTML = location.hash.substring(1);
```

## Content Security Policy

```typescript
// Strict CSP
const csp = [
  "default-src 'self'",
  "script-src 'self' 'strict-dynamic'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self' https://api.myapp.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
```

## DOMPurify Configuration

```typescript
// Allow specific attributes
DOMPurify.sanitize(dirty, {
  ADD_ATTR: ['target'], // Allow target attribute
  ADD_TAGS: ['iframe'], // Allow iframe (careful!)
  FORBID_TAGS: ['style', 'script'],
  FORBID_ATTR: ['onerror', 'onclick'],
});
```
