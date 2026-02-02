# MFA Implementation Reference

## SMS Verification

```typescript
import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function sendSMSCode(phone: string): Promise<string> {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  await client.messages.create({
    body: `Your verification code is: ${code}`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });
  
  return code;
}
```

## WebAuthn/Passkeys

```typescript
import { generateRegistrationOptions, verifyRegistrationResponse } from '@simplewebauthn/server';

const options = await generateRegistrationOptions({
  rpName: 'MyApp',
  rpID: 'myapp.com',
  userID: user.id,
  userName: user.email,
  authenticatorSelection: {
    residentKey: 'preferred',
    userVerification: 'preferred',
  },
});
```

## Recovery Email Flow

```typescript
export async function sendRecoveryEmail(email: string, userId: string) {
  const token = crypto.randomBytes(32).toString('hex');
  
  await redis.set(`mfa_recovery:${token}`, userId, 'EX', 3600);
  
  await sendEmail({
    to: email,
    subject: 'MFA Recovery',
    text: `Click to disable MFA: ${APP_URL}/mfa/recover?token=${token}`,
  });
}
```
