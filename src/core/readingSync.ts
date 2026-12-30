import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { getAuthState, subscribeAuth } from './auth';
import { db } from './firebase';
import { getReadingProgressSnapshot, mergeReadingProgress, subscribe, type ReadingProgressSnapshot } from './store';

/**
 * Keeps Quran reading progress with the signed-in account so a reader who finishes a surah on
 * one phone finds it finished on the next one. Local storage stays the source of truth while
 * offline; the account is merged in (never overwritten downwards) when a session appears.
 */

const PUSH_DELAY_MS = 4000;

let started = false;
let uid: string | null = null;
let pushTimer: number | null = null;
let lastPushed = '';
let pulling = false;

function snapshotKey(snapshot: ReadingProgressSnapshot): string {
  return JSON.stringify(snapshot);
}

async function pushReadingProgress(force = false) {
  if (!uid) return;
  const snapshot = getReadingProgressSnapshot();
  const key = snapshotKey(snapshot);
  if (!force && key === lastPushed) return;
  lastPushed = key;
  try {
    await setDoc(
      doc(db, 'users', uid),
      { reading: { ...snapshot, updatedAt: serverTimestamp() }, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch (error) {
    // Offline, signed out mid-flight, or blocked by rules: local storage already has the data,
    // so the next successful push picks it up instead of surfacing an error to the reader.
    lastPushed = '';
    console.warn('Reading progress sync failed; keeping local copy.', error);
  }
}

async function pullReadingProgress(userId: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return false;
    const reading = (snap.data() as { reading?: Partial<ReadingProgressSnapshot> }).reading;
    return mergeReadingProgress(reading ?? null);
  } catch (error) {
    console.warn('Could not load reading progress from the account.', error);
    return false;
  }
}

function schedulePush() {
  if (!uid || pushTimer !== null) return;
  pushTimer = window.setTimeout(() => {
    pushTimer = null;
    void pushReadingProgress();
  }, PUSH_DELAY_MS);
}

/** Called once at boot; safe to call again, it only wires listeners once. */
export function initReadingSync() {
  if (started || typeof window === 'undefined') return;
  started = true;

  subscribeAuth((authState) => {
    const nextUid = authState.user?.uid ?? null;
    if (nextUid === uid) return;
    uid = nextUid;
    if (!uid) {
      lastPushed = '';
      return;
    }
    // A fresh sign-in adopts the account's progress, then keeps writing to it.
    void (async () => {
      pulling = true;
      try {
        await pullReadingProgress(uid as string);
      } finally {
        pulling = false;
      }
      void pushReadingProgress(true);
    })();
  });

  subscribe(() => {
    if (!uid || pulling) return;
    schedulePush();
  });

  // Also flush when the tab goes away, so closing the app does not lose the last few ayahs.
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void pushReadingProgress();
  });

  const existingUid = getAuthState().user?.uid;
  if (existingUid) {
    uid = existingUid;
    void pullReadingProgress(existingUid);
  }
}
