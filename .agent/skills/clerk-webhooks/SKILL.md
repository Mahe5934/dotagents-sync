---
name: clerk-webhooks
description: Handle Clerk webhook events for user synchronization and event-driven workflows. Covers webhook setup, signature verification, event handling, and database sync patterns. Use when syncing Clerk users with your database.
license: Apache-2.0
compatibility: Clerk 5.x+, Next.js 14+, Node.js 18+
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nextjs
  category: auth
  tags: [clerk, webhooks, authentication, user-sync, events]
allowed-tools: Bash(npm:*) Read Write
---

# Clerk Webhooks

## When to use this skill

Use when synchronizing Clerk user data with your database or triggering workflows on auth events.

**Primary Use Cases:**
- Syncing Clerk users to local database
- Triggering workflows on user creation/deletion
- Handling organization membership changes
- Audit logging for auth events

**Trigger Keywords:** Clerk webhook, Clerk sync, user.created, Svix, webhook verification

## Prerequisites

```bash
npm install svix @clerk/nextjs
```

Configure webhook in Clerk Dashboard:
1. Go to Webhooks in Clerk Dashboard
2. Add endpoint: `https://your-domain.com/api/webhooks/clerk`
3. Select events: user.created, user.updated, user.deleted
4. Copy signing secret to `CLERK_WEBHOOK_SECRET`

## Instructions

### Step 1: Webhook Handler

```typescript
// app/api/webhooks/clerk/route.ts
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  
  if (!WEBHOOK_SECRET) {
    return new Response('Missing webhook secret', { status: 500 });
  }

  // Get headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Missing svix headers', { status: 400 });
  }

  // Get body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Verify signature
  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature
    }) as WebhookEvent;
  } catch (err) {
    console.error('Webhook verification failed:', err);
    return new Response('Invalid signature', { status: 400 });
  }

  // Handle events
  const eventType = evt.type;

  if (eventType === 'user.created') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;
    
    await prisma.user.create({
      data: {
        clerkId: id,
        email: email_addresses[0]?.email_address,
        firstName: first_name,
        lastName: last_name,
        imageUrl: image_url
      }
    });
  }

  if (eventType === 'user.updated') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;
    
    await prisma.user.update({
      where: { clerkId: id },
      data: {
        email: email_addresses[0]?.email_address,
        firstName: first_name,
        lastName: last_name,
        imageUrl: image_url
      }
    });
  }

  if (eventType === 'user.deleted') {
    const { id } = evt.data;
    await prisma.user.delete({ where: { clerkId: id } });
  }

  return new Response('OK', { status: 200 });
}
```

### Step 2: Event Type Handling

```typescript
// Full event handler with all common events
switch (evt.type) {
  case 'user.created':
    await handleUserCreated(evt.data);
    break;
  case 'user.updated':
    await handleUserUpdated(evt.data);
    break;
  case 'user.deleted':
    await handleUserDeleted(evt.data);
    break;
  case 'session.created':
    await logSessionStart(evt.data);
    break;
  case 'organization.created':
    await createOrganization(evt.data);
    break;
  case 'organizationMembership.created':
    await addMember(evt.data);
    break;
  default:
    console.log(`Unhandled event: ${evt.type}`);
}
```

### Step 3: Idempotency

```typescript
// Handle duplicate webhooks
async function handleUserCreated(data: UserJSON) {
  const existing = await prisma.user.findUnique({
    where: { clerkId: data.id }
  });

  if (existing) {
    console.log(`User ${data.id} already exists, skipping`);
    return;
  }

  await prisma.user.create({
    data: {
      clerkId: data.id,
      email: data.email_addresses[0]?.email_address
    }
  });
}
```

### Step 4: Error Handling

```typescript
export async function POST(req: Request) {
  try {
    // ... verification and handling
    return new Response('OK', { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    
    // Return 500 to trigger Clerk retry
    if (error instanceof DatabaseError) {
      return new Response('Database error', { status: 500 });
    }
    
    // Return 400 for validation errors (no retry)
    return new Response('Processing error', { status: 400 });
  }
}
```

## Best Practices

1. **Always verify signatures** - Never skip verification
2. **Handle idempotently** - Webhooks may be retried
3. **Return quickly** - Process async if needed
4. **Log events** - For debugging and auditing

## Troubleshooting

**Webhook not firing:** Check endpoint URL and event subscriptions in Clerk Dashboard  
**Signature invalid:** Ensure `CLERK_WEBHOOK_SECRET` matches dashboard  
**Missing data:** Check if user exists before update/delete

## Success Criteria

- [ ] Signature verification implemented
- [ ] All relevant events handled
- [ ] Database sync working
- [ ] Idempotency ensured

## References

- [Clerk Webhooks](https://clerk.com/docs/integrations/webhooks)
- [Svix Verification](https://docs.svix.com/receiving/verifying-payloads)
