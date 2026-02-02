---
name: mfa-implementation
description: Implement multi-factor authentication (MFA) with TOTP, SMS, and backup codes. Covers authenticator app setup, recovery options, and security best practices. Use when adding additional login security beyond passwords.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: nodejs
  category: security
  runtime: nodejs
  platform: multi
  tags: [mfa, 2fa, totp, authenticator, security, two-factor]
allowed-tools: Bash(npm:*) Read Write
---

# MFA Implementation

## When to use this skill

Use this skill when implementing multi-factor authentication to add additional security layers.

**Primary Use Cases:**
- Adding TOTP (Time-based One-Time Password) support
- Implementing SMS verification as second factor
- Generating and managing backup codes
- Enforcing MFA for sensitive operations

**Trigger Keywords**: MFA, 2FA, two-factor, TOTP, authenticator app, Google Authenticator, backup codes

**Related Skills**: `jwt-implementation`, `auth-provider-selection`, `security-headers-helmet`

**When NOT to use**: When using managed auth with built-in MFA (Clerk, Auth0)

---

## Prerequisites

```bash
npm install otpauth qrcode
npm install --save-dev @types/qrcode
```

---

## Instructions

### Step 1: Generate TOTP Secret

```typescript
// lib/mfa.ts
import { TOTP, Secret } from 'otpauth';

export function generateTOTPSecret(email: string, issuer: string = 'MyApp') {
  const secret = new Secret({ size: 20 });
  
  const totp = new TOTP({
    issuer,
    label: email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret,
  });
  
  return {
    secret: secret.base32,
    uri: totp.toString(), // otpauth://totp/...
  };
}
```

### Step 2: Generate QR Code

```typescript
import QRCode from 'qrcode';

export async function generateQRCode(uri: string): Promise<string> {
  return QRCode.toDataURL(uri);
}
```

### Step 3: Verify TOTP Code

```typescript
export function verifyTOTP(token: string, secretBase32: string): boolean {
  const totp = new TOTP({
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: Secret.fromBase32(secretBase32),
  });
  
  // Allow 1 period window for clock drift
  const delta = totp.validate({ token, window: 1 });
  return delta !== null;
}
```

### Step 4: Generate Backup Codes

```typescript
import crypto from 'crypto';

export function generateBackupCodes(count: number = 10): string[] {
  return Array.from({ length: count }, () =>
    crypto.randomBytes(4).toString('hex').toUpperCase()
  );
}
```

### Step 5: API Endpoints

```typescript
// app/api/mfa/setup/route.ts
export async function POST(request: Request) {
  const { userId } = await getSession(request);
  
  const { secret, uri } = generateTOTPSecret(user.email);
  const qrCode = await generateQRCode(uri);
  
  // Store secret temporarily (not yet verified)
  await redis.set(`mfa_setup:${userId}`, secret, 'EX', 300);
  
  return NextResponse.json({ qrCode, secret });
}

// app/api/mfa/verify/route.ts
export async function POST(request: Request) {
  const { userId } = await getSession(request);
  const { code } = await request.json();
  
  const secret = await redis.get(`mfa_setup:${userId}`);
  if (!secret) return NextResponse.json({ error: 'Setup expired' }, { status: 400 });
  
  if (!verifyTOTP(code, secret)) {
    return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
  }
  
  // Store verified secret and generate backup codes
  const backupCodes = generateBackupCodes();
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      mfaSecret: secret,
      mfaEnabled: true,
      backupCodes: await hashBackupCodes(backupCodes),
    },
  });
  
  await redis.del(`mfa_setup:${userId}`);
  
  return NextResponse.json({ backupCodes });
}
```

---

## Examples

### Example 1: MFA Login Flow

```typescript
// 1. User enters email/password
// 2. If MFA enabled, return challenge token
// 3. User enters TOTP code
// 4. Verify and complete login

export async function verifyMFALogin(userId: string, code: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  // Try TOTP first
  if (verifyTOTP(code, user.mfaSecret)) {
    return true;
  }
  
  // Try backup code
  const hashedCodes = user.backupCodes;
  for (let i = 0; i < hashedCodes.length; i++) {
    if (await bcrypt.compare(code, hashedCodes[i])) {
      // Remove used backup code
      hashedCodes.splice(i, 1);
      await prisma.user.update({
        where: { id: userId },
        data: { backupCodes: hashedCodes },
      });
      return true;
    }
  }
  
  return false;
}
```

---

## Best Practices

1. **Store Secrets Encrypted**: Encrypt TOTP secrets at rest
2. **Rate Limit Verification**: Prevent brute force attempts
3. **Show Backup Codes Once**: Only display during setup

---

## Success Criteria

- [ ] TOTP secret generation works
- [ ] QR code scans in authenticator app
- [ ] Code verification accepts valid codes
- [ ] Backup codes work for recovery

---

## References

- [TOTP RFC 6238](https://datatracker.ietf.org/doc/html/rfc6238)
- [otpauth Library](https://github.com/hectorm/otpauth)
