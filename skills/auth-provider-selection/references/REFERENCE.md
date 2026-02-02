# Auth Provider Selection Reference

## Feature Deep Dive

### Clerk Advanced Features
- Organization management with invites
- User impersonation for support
- Device management
- OAuth apps (be an OAuth provider)
- Waitlist mode

### Auth.js Advanced Features
- Multiple database adapters
- Custom sign-in pages
- Event callbacks
- JWT customization
- Edge runtime support

### Supabase Auth Advanced Features
- Magic link authentication
- Phone OTP
- PKCE flow built-in
- JWT templates
- Custom SMTP

### Firebase Auth Advanced Features
- Anonymous authentication
- Account linking
- Custom tokens
- Multi-tenancy
- Identity platform upgrade

### Better-Auth Advanced Features
- Session management
- Account linking
- Organization plugin
- Two-factor plugin
- Custom database adapters

## Security Comparison

| Feature | Clerk | Auth.js | Supabase | Firebase | Better-Auth |
|---------|-------|---------|----------|----------|-------------|
| PKCE | Auto | Manual | Auto | Auto | Plugin |
| Token Rotation | Auto | Config | Auto | Auto | Config |
| Brute Force | Built-in | DIY | Built-in | Built-in | Plugin |
| Session Revocation | Instant | DB | Instant | Delayed | DB |
