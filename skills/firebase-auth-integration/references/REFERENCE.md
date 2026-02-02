# Firebase Auth Reference

## Phone Authentication

```typescript
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

// Setup recaptcha
const recaptcha = new RecaptchaVerifier(auth, 'recaptcha-container', {
  size: 'invisible',
});

// Send verification code
const confirmation = await signInWithPhoneNumber(auth, '+1234567890', recaptcha);

// Verify code
await confirmation.confirm(code);
```

## Anonymous Authentication

```typescript
import { signInAnonymously, linkWithCredential, EmailAuthProvider } from 'firebase/auth';

// Anonymous sign in
await signInAnonymously(auth);

// Upgrade to permanent account
const credential = EmailAuthProvider.credential(email, password);
await linkWithCredential(auth.currentUser, credential);
```

## Custom Claims (Admin SDK)

```typescript
// Set custom claims
await adminAuth.setCustomUserClaims(uid, { role: 'admin' });

// Force token refresh on client
await auth.currentUser?.getIdToken(true);

// Access claims
const token = await auth.currentUser?.getIdTokenResult();
const role = token?.claims.role;
```

## Email Verification

```typescript
import { sendEmailVerification } from 'firebase/auth';

await sendEmailVerification(auth.currentUser);

// Check verification status
if (auth.currentUser?.emailVerified) {
  // Proceed
}
```
