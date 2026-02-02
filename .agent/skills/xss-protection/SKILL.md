---
name: xss-protection
description: Implement XSS (Cross-Site Scripting) prevention in web applications. Covers output encoding, Content Security Policy, and sanitization. Use when handling user-generated content or dynamic HTML rendering.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [xss, security, sanitization, encoding, csp]
allowed-tools: Bash(npm:*) Read Write
---

# XSS Protection

## When to use this skill

Use this skill when preventing Cross-Site Scripting attacks in web applications.

**Primary Use Cases:**
- Displaying user-generated content
- Building CMSs or forums
- Rendering dynamic HTML
- Handling URL parameters in output

**Trigger Keywords**: XSS, cross-site scripting, sanitize HTML, encode output, DOMPurify, script injection

**Related Skills**: `security-headers-helmet`, `content-security-policy`, `csrf-protection`

---

## Prerequisites

```bash
npm install dompurify isomorphic-dompurify
npm install --save-dev @types/dompurify
```

---

## Instructions

### Step 1: Output Encoding

```typescript
// lib/security/encode.ts
export function htmlEncode(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function jsEncode(str: string): string {
  return JSON.stringify(str).slice(1, -1);
}

export function urlEncode(str: string): string {
  return encodeURIComponent(str);
}
```

### Step 2: HTML Sanitization

```typescript
import DOMPurify from 'isomorphic-dompurify';

// Basic sanitization
export function sanitizeHTML(dirty: string): string {
  return DOMPurify.sanitize(dirty);
}

// Strict sanitization - text only
export function sanitizeToText(dirty: string): string {
  return DOMPurify.sanitize(dirty, { ALLOWED_TAGS: [] });
}

// Custom allowed tags
export function sanitizeRichText(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'li'],
    ALLOWED_ATTR: ['href', 'target'],
    ALLOW_DATA_ATTR: false,
  });
}
```

### Step 3: React Safe Rendering

```typescript
// Safe - React auto-escapes
function SafeComponent({ userInput }: { userInput: string }) {
  return <div>{userInput}</div>; // Auto-escaped
}

// Dangerous - sanitize first if MUST use
function DangerousComponent({ html }: { html: string }) {
  const sanitized = sanitizeRichText(html);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
```

### Step 4: URL Validation

```typescript
export function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    // Only allow http/https protocols
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

// Sanitize URL for href
export function sanitizeUrl(url: string): string {
  if (!isSafeUrl(url)) {
    return '#'; // Safe fallback
  }
  return url;
}

// Usage
<a href={sanitizeUrl(userProvidedUrl)}>Link</a>
```

---

## Examples

### Example 1: User Comment Display

```typescript
interface Comment {
  author: string;
  content: string;
  website?: string;
}

function CommentDisplay({ comment }: { comment: Comment }) {
  return (
    <div className="comment">
      {/* Author name - plain text, auto-escaped */}
      <strong>{comment.author}</strong>
      
      {/* Content - allow basic formatting */}
      <div
        dangerouslySetInnerHTML={{
          __html: sanitizeRichText(comment.content),
        }}
      />
      
      {/* Website link - validate URL */}
      {comment.website && isSafeUrl(comment.website) && (
        <a href={comment.website} target="_blank" rel="noopener noreferrer">
          Website
        </a>
      )}
    </div>
  );
}
```

---

## Best Practices

1. **Encode By Default**: Always encode output, sanitize only when needed
2. **Use Framework Escaping**: React/Vue auto-escape, don't bypass
3. **Validate URLs**: Only allow http/https protocols

---

## Success Criteria

- [ ] User input encoded in output context
- [ ] HTML sanitized before dangerouslySetInnerHTML
- [ ] URLs validated before rendering
- [ ] CSP headers configured

---

## References

- [OWASP XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [DOMPurify](https://github.com/cure53/DOMPurify)
