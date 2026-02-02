---
name: firebase-auth-integration
description: Integrate Firebase Authentication into web applications. Covers email/password, OAuth providers, phone auth, and session management. Use when building applications in the Google/Firebase ecosystem or requiring mobile-first authentication.
license: Apache-2.0
compatibility: Designed for Claude Code. Requires Node.js 18+, Firebase project.
metadata:
  author: agent-skills-system
  version: "1.0.0"
  framework: firebase
  category: security
  runtime: nodejs
  platform: multi
  tags: [firebase, authentication, google, oauth, mobile-first]
allowed-tools: Bash(npm:*) Bash(npx:*) Read Write
---

# Firebase Auth Integration

## When to use this skill

Use this skill when implementing authentication using Firebase Authentication in web or mobile applications.

**Primary Use Cases:**
- Mobile-first applications with Firebase backend
- Google ecosystem integration
- Phone number authentication
- Anonymous auth with progressive profiling

**Trigger Keywords**: Firebase Auth, firebase/auth, signInWithPopup, onAuthStateChanged, Firebase user

**Related Skills**: `clerk-integration`, `jwt-implementation`, `auth-provider-selection`

**When NOT to use**: When not using Firebase ecosystem, when needing self-hosted auth

---

## Prerequisites

```bash
npm install firebase firebase-admin
```

```bash
# .env.local
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
FIREBASE_ADMIN_PRIVATE_KEY=your_private_key
FIREBASE_ADMIN_CLIENT_EMAIL=your_client_email
```

---

## Instructions

### Step 1: Initialize Firebase

```typescript
// lib/firebase/client.ts
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
```

### Step 2: Implement Auth Methods

```typescript
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

// Email/Password Sign Up
export async function signUp(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

// Email/Password Sign In
export async function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

// Google Sign In
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
}

// Sign Out
export async function logout() {
  return signOut(auth);
}
```

### Step 3: Auth State Listener

```typescript
'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { user, loading };
}
```

### Step 4: Server-Side Verification

```typescript
// lib/firebase/admin.ts
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const app = getApps().length === 0
  ? initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    })
  : getApps()[0];

export const adminAuth = getAuth(app);

// Verify ID Token
export async function verifyIdToken(token: string) {
  return adminAuth.verifyIdToken(token);
}
```

---

## Examples

### Example 1: Protected API Route

```typescript
// app/api/user/route.ts
import { verifyIdToken } from '@/lib/firebase/admin';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const token = request.headers.get('Authorization')?.split('Bearer ')[1];
  
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const decoded = await verifyIdToken(token);
    return NextResponse.json({ uid: decoded.uid, email: decoded.email });
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
```

### Example 2: Auth Context Provider

```typescript
'use client';
import { createContext, useContext } from 'react';
import { useAuth } from '@/hooks/useAuth';

const AuthContext = createContext<ReturnType<typeof useAuth> | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be within AuthProvider');
  return context;
}
```

---

## Best Practices

1. **Use ID Tokens for API Auth**: Call `user.getIdToken()` and pass to backend
2. **Handle Token Refresh**: Firebase SDK auto-refreshes tokens
3. **Implement Custom Claims**: Use admin SDK to add roles to tokens

---

## Success Criteria

- [ ] Firebase initialized correctly
- [ ] Auth state persists across page reloads
- [ ] Server-side token verification works
- [ ] OAuth providers redirect correctly

---

## References

- [Firebase Auth Documentation](https://firebase.google.com/docs/auth)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
