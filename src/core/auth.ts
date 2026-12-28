import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { getState } from './store';

export interface AuthSessionUser {
  uid?: string;
  email: string;
  displayName: string;
  photoURL?: string;
  provider: 'google' | 'otp';
}

export interface AuthState {
  ready: boolean;
  user: AuthSessionUser | null;
  otpEmailConfigured: boolean;
}

type AuthListener = (state: AuthState) => void;

const listeners = new Set<AuthListener>();

// OTP bearer token stays strictly in JS memory (never written to localStorage/sessionStorage)
let otpBearerToken: string | null = null;
let initialized = false;
let currentState: AuthState = {
  ready: false,
  user: null,
  otpEmailConfigured: false,
};

function notify() {
  listeners.forEach((fn) => fn(currentState));
}

export function getAuthState(): AuthState {
  return currentState;
}

export function subscribeAuth(listener: AuthListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function syncUserProfileToFirestore(user: User) {
  if (!user.email || !user.emailVerified) return;
  const path = `users/${user.uid}`;
  const prefs = getState().prefs;
  const displayName = (user.displayName?.trim() || user.email.split('@')[0] || 'User').slice(0, 120);
  const safePhotoURL = user.photoURL && user.photoURL.startsWith('https://') ? user.photoURL.slice(0, 500) : undefined;

  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        email: user.email.slice(0, 254),
        displayName,
        language: prefs.language,
        theme: prefs.theme,
        cityId: prefs.cityId.slice(0, 64),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safePhotoURL) payload.photoURL = safePhotoURL;
      await setDoc(ref, payload);
    } else {
      const patch: Record<string, unknown> = {
        displayName,
        language: prefs.language,
        theme: prefs.theme,
        cityId: prefs.cityId.slice(0, 64),
        updatedAt: serverTimestamp(),
      };
      if (safePhotoURL) patch.photoURL = safePhotoURL;
      await updateDoc(ref, patch);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function refreshAuthCapabilities() {
  try {
    const res = await fetch('/api/auth/capabilities', { headers: { Accept: 'application/json' } });
    if (!res.ok) return;
    const data = (await res.json()) as { otpEmailConfigured?: boolean };
    currentState = {
      ...currentState,
      otpEmailConfigured: Boolean(data.otpEmailConfigured),
    };
    notify();
  } catch {
    // Offline or standalone static preview
  }
}

export function initAuth() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  onAuthStateChanged(auth, (fbUser) => {
    if (fbUser && fbUser.email) {
      otpBearerToken = null;
      currentState = {
        ...currentState,
        ready: true,
        user: {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName?.trim() || fbUser.email.split('@')[0] || 'User',
          photoURL: fbUser.photoURL && fbUser.photoURL.startsWith('https://') ? fbUser.photoURL : undefined,
          provider: 'google',
        },
      };
      notify();
      void syncUserProfileToFirestore(fbUser).catch(() => {
        // Error already logged with structured context in handleFirestoreError
      });
    } else if (!otpBearerToken) {
      currentState = {
        ...currentState,
        ready: true,
        user: null,
      };
      notify();
    } else {
      currentState = { ...currentState, ready: true };
      notify();
    }
  });

  void refreshAuthCapabilities();
}

export async function signInWithGooglePopup(): Promise<AuthSessionUser> {
  const result = await signInWithPopup(auth, googleProvider);
  const fbUser = result.user;
  if (!fbUser.email) {
    throw new Error('Google account did not return an email address.');
  }
  otpBearerToken = null;
  const sessionUser: AuthSessionUser = {
    uid: fbUser.uid,
    email: fbUser.email,
    displayName: fbUser.displayName?.trim() || fbUser.email.split('@')[0] || 'User',
    photoURL: fbUser.photoURL && fbUser.photoURL.startsWith('https://') ? fbUser.photoURL : undefined,
    provider: 'google',
  };
  currentState = { ...currentState, ready: true, user: sessionUser };
  notify();
  return sessionUser;
}

export async function requestEmailOtp(email: string): Promise<{ ok: boolean; message: string; code?: string }> {
  const res = await fetch('/api/auth/otp/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
  });
  const data = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
  if (!res.ok) {
    return {
      ok: false,
      code: data.code,
      message: data.message || 'Could not send OTP right now.',
    };
  }
  return {
    ok: true,
    message: data.message || 'OTP sent to your email.',
  };
}

export async function verifyEmailOtp(email: string, otp: string): Promise<{ ok: boolean; message?: string; user?: AuthSessionUser }> {
  const res = await fetch('/api/auth/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim() }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    email?: string;
    displayName?: string;
    message?: string;
  };
  if (!res.ok || !data.token || !data.email) {
    return { ok: false, message: data.message || 'Invalid or expired OTP.' };
  }
  otpBearerToken = data.token;
  const sessionUser: AuthSessionUser = {
    email: data.email,
    displayName: data.displayName || data.email.split('@')[0] || 'User',
    provider: 'otp',
  };
  currentState = { ...currentState, ready: true, user: sessionUser };
  notify();
  return { ok: true, user: sessionUser };
}

export async function signOutCurrentUser(): Promise<void> {
  if (currentState.user?.provider === 'google' || auth.currentUser) {
    await signOut(auth);
  }
  if (otpBearerToken) {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${otpBearerToken}` },
      });
    } catch {
      // Clear local session regardless of network
    }
    otpBearerToken = null;
  }
  currentState = { ...currentState, ready: true, user: null };
  notify();
}
