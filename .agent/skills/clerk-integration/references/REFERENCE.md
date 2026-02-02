# Clerk Integration Reference

## Advanced Configuration

### Custom Appearance

```typescript
import { ClerkProvider } from '@clerk/nextjs';
import { dark } from '@clerk/themes';

<ClerkProvider
  appearance={{
    baseTheme: dark,
    variables: {
      colorPrimary: '#6366f1',
      borderRadius: '0.5rem',
    },
    elements: {
      card: 'shadow-xl border',
      formButtonPrimary: 'bg-indigo-600 hover:bg-indigo-700',
    },
  }}
>
```

### Organization Features

```typescript
import { OrganizationSwitcher, CreateOrganization } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';

// Get organization context
const { orgId, orgRole } = await auth();

// Switcher component
<OrganizationSwitcher
  hidePersonal
  afterSelectOrganizationUrl="/dashboard"
/>
```

### Webhooks Setup

1. Configure webhook URL in Clerk Dashboard
2. Handle events in API route:

```typescript
// app/api/webhooks/clerk/route.ts
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  const headerPayload = headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  const body = await req.text();
  const wh = new Webhook(WEBHOOK_SECRET);
  
  let evt: WebhookEvent;
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    return new Response('Invalid signature', { status: 400 });
  }

  switch (evt.type) {
    case 'user.created':
      // Sync user to database
      break;
    case 'user.updated':
      // Update user in database
      break;
  }

  return new Response('OK', { status: 200 });
}
```

## Token Management

### Get JWT for External APIs

```typescript
const { getToken } = useAuth();

// Default token
const token = await getToken();

// Custom template token
const customToken = await getToken({ template: 'supabase' });

// Use in fetch
fetch('/external-api', {
  headers: { Authorization: `Bearer ${token}` }
});
```

## Session Claims

Configure custom claims in Clerk Dashboard under JWT Templates:

```json
{
  "metadata": "{{user.public_metadata}}",
  "role": "{{user.public_metadata.role}}"
}
```

Access in app:

```typescript
const { sessionClaims } = await auth();
const role = sessionClaims?.role;
```
