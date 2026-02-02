# Better-Auth Reference

## Advanced Configuration

### Custom Fields

```typescript
export const auth = betterAuth({
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'user',
      },
      organizationId: {
        type: 'string',
        required: false,
      },
    },
  },
});
```

### Plugins

```typescript
import { twoFactor } from 'better-auth/plugins/two-factor';
import { organization } from 'better-auth/plugins/organization';

export const auth = betterAuth({
  plugins: [
    twoFactor({
      issuer: 'MyApp',
    }),
    organization({
      allowUserToCreateOrganization: true,
    }),
  ],
});
```

### Rate Limiting

```typescript
export const auth = betterAuth({
  rateLimit: {
    window: 60, // 1 minute
    max: 10, // 10 requests per window
  },
});
```

## Hooks

```typescript
export const auth = betterAuth({
  hooks: {
    before: [
      {
        matcher: (context) => context.path === '/sign-up',
        handler: async (context) => {
          // Pre-signup validation
          return context;
        },
      },
    ],
    after: [
      {
        matcher: (context) => context.path === '/sign-up',
        handler: async (context) => {
          // Post-signup actions
          await sendWelcomeEmail(context.data.user.email);
          return context;
        },
      },
    ],
  },
});
```
