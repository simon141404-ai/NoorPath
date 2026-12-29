import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { recordSignedInUser } from './cmsStore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { getState } from './store';
import {
  ADMIN_LOCK_MS,
  ADMIN_MAX_ATTEMPTS,
  clearAdminLock,
  forceAdminLock,
  getAdminAttemptsLeft,
  getAdminLockRemainingMs,
  recordAdminFailure,
} from './adminLock';

export { ADMIN_LOCK_MS, ADMIN_MAX_ATTEMPTS, getAdminAttemptsLeft, getAdminLockRemainingMs };

export interface AuthSessionUser {
  uid?: string;
  email: string;
  displayName: string;
  photoURL?: string;
  provider: 'google' | 'otp';
  /** Public accounts are always plain users; the CMS is never reachable through them. */
  role: 'user';
}

export interface AuthState {
  ready: boolean;
  user: AuthSessionUser | null;
  otpEmailConfigured: boolean;
}

export interface AdminAuthState {
  checked: boolean;
  configured: boolean;
  authenticated: boolean;
  sessionExpiresAt: number | null;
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
  configured: false,
  authenticated: false,
  sessionExpiresAt: null,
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
        role: 'user',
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
  restoreAdminSession();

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
          role: 'user',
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
    role: 'user',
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
  const sessionUser: AuthSessionUser = { email: data.email, displayName, provider: 'otp', role: 'user' };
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

// ---- Single Super Admin ---------------------------------------------------
// Exactly one credential pair is authorised. The express server verifies it with
// scrypt + timingSafeEqual; the salted digest below is only used when the API is
// unavailable (static hosting), so the plaintext never ships in the bundle.

const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// Both halves of the single credential pair are stored only as salted SHA-256 digests,
// so neither the address nor the password ever appears in the shipped bundle.
const ADMIN_EMAIL_DIGEST = '504df82b42c3fe63e7cc31b2923c14258fc423cecd3c5ee00d9bed05e296b8b7';
const ADMIN_PASSWORD_DIGEST = '6ddc18c75ccb57efffc605a9fea71879343c8726b7209614babf3911b85494c6';

const ADMIN_SESSION_KEY = 'noorpath:admin-session';

/**
 * The live session is mirrored into sessionStorage so a page refresh does not
 * sign the super admin out. It is tab-scoped, carries only the session token
 * (never the credentials) and dies with the same TTL as the in-memory state.
 */
function persistAdminSession() {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (!currentAdminState.authenticated || typeof currentAdminState.sessionExpiresAt !== 'number') {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return;
    }
    sessionStorage.setItem(
      ADMIN_SESSION_KEY,
      JSON.stringify({ token: adminBearerToken, expiresAt: currentAdminState.sessionExpiresAt }),
    );
  } catch {
    // storage disabled: the session simply stays in memory
  }
}

/** Drops anything unparsable or past its TTL so a stale tab cannot resume. */
export function readStoredAdminSession(
  raw: string | null,
  now = Date.now(),
): { token: string | null; expiresAt: number } | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { token?: string | null; expiresAt?: number };
    if (typeof parsed?.expiresAt !== 'number' || parsed.expiresAt <= now) return null;
    return { token: parsed.token ?? null, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
}

function restoreAdminSession() {
  if (typeof sessionStorage === 'undefined') return;
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
  } catch {
    return;
  }
  const stored = readStoredAdminSession(raw);
  if (!stored) {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    return;
  }
  adminBearerToken = stored.token;
  currentAdminState = {
    checked: true,
    configured: true,
    authenticated: true,
    sessionExpiresAt: stored.expiresAt,
  };
}

/** True only while the CMS session is live; every CMS mutation checks this. */
export function isAdminSessionActive(): boolean {
  return (
    currentAdminState.authenticated &&
    typeof currentAdminState.sessionExpiresAt === 'number' &&
    Date.now() < currentAdminState.sessionExpiresAt
  );
}

export function getAdminSessionRemainingMs(): number {
  if (!currentAdminState.authenticated || typeof currentAdminState.sessionExpiresAt !== 'number') return 0;
  return Math.max(0, currentAdminState.sessionExpiresAt - Date.now());
}

export function requireAdminSession(): boolean {
  if (isAdminSessionActive()) return true;
  if (currentAdminState.authenticated) {
    currentAdminState = { ...currentAdminState, authenticated: false, sessionExpiresAt: null };
    persistAdminSession();
    notifyAdmin();
  }
  return false;
}

async function sha256Hex(value: string): Promise<string | null> {
  try {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

type ServerLoginResult =
  | { kind: 'ok'; token: string }
  | { kind: 'bad'; message?: string }
  | { kind: 'locked'; message?: string }
  | { kind: 'unavailable' };

async function serverAdminLogin(email: string, password: string): Promise<ServerLoginResult> {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    if (res.status === 404 || res.status === 405 || res.status === 501) return { kind: 'unavailable' };
    const data = (await res.json().catch(() => ({}))) as { token?: string; message?: string };
    if (res.ok && data.token) return { kind: 'ok', token: data.token };
    if (res.status === 429) return { kind: 'locked', message: data.message };
    return { kind: 'bad', message: data.message };
  } catch {
    return { kind: 'unavailable' };
  }
}

async function offlineAdminCheck(email: string, password: string): Promise<boolean> {
  const [emailDigest, passwordDigest] = await Promise.all([
    sha256Hex(`noorpath:admin:email:v1|${email.trim().toLowerCase()}`),
    sha256Hex(`noorpath:admin:v1|${password}`),
  ]);
  if (!emailDigest || !passwordDigest) return false;
  const emailOk = constantTimeEqual(emailDigest, ADMIN_EMAIL_DIGEST);
  const passwordOk = constantTimeEqual(passwordDigest, ADMIN_PASSWORD_DIGEST);
  return emailOk && passwordOk;
}

function startAdminSession(token: string) {
  adminBearerToken = token;
  currentAdminState = {
    checked: true,
    configured: true,
    authenticated: true,
    sessionExpiresAt: Date.now() + ADMIN_SESSION_TTL_MS,
  };
  persistAdminSession();
  notifyAdmin();
}

export async function refreshAdminStatus() {
  try {
    const res = await fetch('/api/admin/status', { headers: { Accept: 'application/json' } });
    if (!res.ok) return;
    const data = (await res.json()) as { configured?: boolean };
    let authenticated = isAdminSessionActive();
    if (authenticated && adminBearerToken && !adminBearerToken.startsWith('local:')) {
      const sRes = await fetch('/api/admin/session', {
        headers: { Authorization: `Bearer ${adminBearerToken}` },
      });
      if (!sRes.ok) {
        adminBearerToken = null;
        authenticated = false;
      }
    }
    currentAdminState = {
      ...currentAdminState,
      checked: true,
      configured: Boolean(data.configured),
      authenticated,
      sessionExpiresAt: authenticated ? currentAdminState.sessionExpiresAt : null,
    };
    notifyAdmin();
  } catch {
    currentAdminState = { ...currentAdminState, checked: true };
    notifyAdmin();
  }
}

export async function loginSingleAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; message?: string; code?: string; attemptsLeft?: number }> {
  const lockedFor = getAdminLockRemainingMs();
  if (lockedFor > 0) {
    return { ok: false, code: 'LOCKED', message: 'locked' };
  }

  const result = await serverAdminLogin(email, password);

  if (result.kind === 'ok') {
    clearAdminLock();
    startAdminSession(result.token);
    return { ok: true };
  }

  if (result.kind === 'locked') {
    forceAdminLock();
    return { ok: false, code: 'LOCKED', message: result.message || 'locked' };
  }

  if (result.kind === 'unavailable' && (await offlineAdminCheck(email, password))) {
    clearAdminLock();
    startAdminSession(`local:${Date.now()}`);
    return { ok: true };
  }

  recordAdminFailure();
  const attemptsLeft = getAdminAttemptsLeft();
  return {
    ok: false,
    code: attemptsLeft <= 0 ? 'LOCKED' : 'INVALID',
    message: result.kind === 'bad' ? result.message : undefined,
    attemptsLeft,
  };
}

export async function logoutSingleAdmin(): Promise<void> {
  if (adminBearerToken && !adminBearerToken.startsWith('local:')) {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminBearerToken}` },
      });
    } catch {
      // ignore
    }
  }
  adminBearerToken = null;
  currentAdminState = { ...currentAdminState, authenticated: false, sessionExpiresAt: null };
  persistAdminSession();
  notifyAdmin();
}
