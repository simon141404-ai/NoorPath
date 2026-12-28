import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { recordSignedInUser } from './cmsStore';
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

export interface AdminAuthState {
  checked: boolean;
  adminEmail: string;
  needsSetup: boolean;
  envManaged: boolean;
  authenticated: boolean;
}

type AuthListener = (state: AuthState) => void;
type AdminAuthListener = (state: AdminAuthState) => void;

const listeners = new Set<AuthListener>();
const adminListeners = new Set<AdminAuthListener>();

// All custom bearer tokens live strictly in JS memory (never localStorage/sessionStorage)
let otpBearerToken: string | null = null;
let adminBearerToken: string | null = null;
let initialized = false;

let currentState: AuthState = {
  ready: false,
  user: null,
  otpEmailConfigured: false,
};

let currentAdminState: AdminAuthState = {
  checked: false,
  adminEmail: 'admin@noorpath.com',
  needsSetup: false,
  envManaged: false,
  authenticated: false,
};

function notify() {
  listeners.forEach((fn) => fn(currentState));
}

function notifyAdmin() {
  adminListeners.forEach((fn) => fn(currentAdminState));
}

export function getAuthState(): AuthState {
  return currentState;
}

export function subscribeAuth(listener: AuthListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAdminAuthState(): AdminAuthState {
  return currentAdminState;
}

export function subscribeAdminAuth(listener: AdminAuthListener): () => void {
  adminListeners.add(listener);
  return () => adminListeners.delete(listener);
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
      const displayName = fbUser.displayName?.trim() || fbUser.email.split('@')[0] || 'User';
      currentState = {
        ...currentState,
        ready: true,
        user: {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName,
          photoURL: fbUser.photoURL && fbUser.photoURL.startsWith('https://') ? fbUser.photoURL : undefined,
          provider: 'google',
        },
      };
      recordSignedInUser(fbUser.email, displayName, 'Google');
      notify();
      void syncUserProfileToFirestore(fbUser).catch(() => {
        // Error already logged with structured context in handleFirestoreError
      });
    } else if (!otpBearerToken) {
      currentState = { ...currentState, ready: true, user: null };
      notify();
    } else {
      currentState = { ...currentState, ready: true };
      notify();
    }
  });

  void refreshAuthCapabilities();
  void refreshAdminStatus();
}

export async function signInWithGooglePopup(): Promise<AuthSessionUser> {
  const result = await signInWithPopup(auth, googleProvider);
  const fbUser = result.user;
  if (!fbUser.email) {
    throw new Error('Google account did not return an email address.');
  }
  otpBearerToken = null;
  const displayName = fbUser.displayName?.trim() || fbUser.email.split('@')[0] || 'User';
  const sessionUser: AuthSessionUser = {
    uid: fbUser.uid,
    email: fbUser.email,
    displayName,
    photoURL: fbUser.photoURL && fbUser.photoURL.startsWith('https://') ? fbUser.photoURL : undefined,
    provider: 'google',
  };
  currentState = { ...currentState, ready: true, user: sessionUser };
  recordSignedInUser(fbUser.email, displayName, 'Google');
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
    return { ok: false, code: data.code, message: data.message || 'Could not send OTP right now.' };
  }
  return { ok: true, message: data.message || 'OTP sent to your email.' };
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
  const displayName = data.displayName || data.email.split('@')[0] || 'User';
  const sessionUser: AuthSessionUser = { email: data.email, displayName, provider: 'otp' };
  currentState = { ...currentState, ready: true, user: sessionUser };
  recordSignedInUser(data.email, displayName, 'Gmail OTP');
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
      // ignore network errors on logout
    }
    otpBearerToken = null;
  }
  currentState = { ...currentState, ready: true, user: null };
  notify();
}

// Single Super Admin Auth Helpers
export async function refreshAdminStatus() {
  try {
    const res = await fetch('/api/admin/status', { headers: { Accept: 'application/json' } });
    if (!res.ok) return;
    const data = (await res.json()) as {
      adminEmail?: string;
      needsSetup?: boolean;
      envManaged?: boolean;
    };
    let authenticated = false;
    if (adminBearerToken) {
      const sRes = await fetch('/api/admin/session', {
        headers: { Authorization: `Bearer ${adminBearerToken}` },
      });
      authenticated = sRes.ok;
      if (!authenticated) adminBearerToken = null;
    }
    currentAdminState = {
      checked: true,
      adminEmail: data.adminEmail || 'admin@noorpath.com',
      needsSetup: Boolean(data.needsSetup),
      envManaged: Boolean(data.envManaged),
      authenticated,
    };
    notifyAdmin();
  } catch {
    currentAdminState = { ...currentAdminState, checked: true };
    notifyAdmin();
  }
}

export async function setupFirstRunAdmin(password: string): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: currentAdminState.adminEmail, password }),
  });
  const data = (await res.json().catch(() => ({}))) as { token?: string; email?: string; message?: string };
  if (!res.ok || !data.token) {
    return { ok: false, message: data.message || 'Could not initialize admin account.' };
  }
  adminBearerToken = data.token;
  currentAdminState = {
    checked: true,
    adminEmail: data.email || currentAdminState.adminEmail,
    needsSetup: false,
    envManaged: false,
    authenticated: true,
  };
  notifyAdmin();
  return { ok: true };
}

export async function loginSingleAdmin(email: string, password: string): Promise<{ ok: boolean; message?: string; code?: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    email?: string;
    message?: string;
    code?: string;
  };
  if (!res.ok || !data.token) {
    return { ok: false, code: data.code, message: data.message || 'Invalid credentials.' };
  }
  adminBearerToken = data.token;
  currentAdminState = {
    ...currentAdminState,
    checked: true,
    adminEmail: data.email || currentAdminState.adminEmail,
    needsSetup: false,
    authenticated: true,
  };
  notifyAdmin();
  return { ok: true };
}

export async function logoutSingleAdmin(): Promise<void> {
  if (adminBearerToken) {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminBearerToken}` },
      });
    } catch {
      // ignore
    }
    adminBearerToken = null;
  }
  currentAdminState = { ...currentAdminState, authenticated: false };
  notifyAdmin();
}
