/**
 * Lightweight Quran/Dua audio recitation controller.
 * Supports licensed audio streams (e.g., EveryAyah / AlQuran Cloud CDN when user opts in online)
 * without fabricating local audio files. Fails gracefully when offline.
 */
export interface ReciterOption {
  id: string;
  folder: string;
  nameBn: string;
  nameEn: string;
}

export const RECITERS: ReciterOption[] = [
  { id: 'alafasy', folder: 'Alafasy_128kbps', nameBn: 'মিশারি আল-আফাসি', nameEn: 'Mishary Alafasy' },
  { id: 'husary', folder: 'Husary_128kbps', nameBn: 'মাহমুদ খলিল আল-হুসারি', nameEn: 'Mahmoud Al-Husary' },
  { id: 'abdulbasit', folder: 'Abdul_Basit_Murattal_192kbps', nameBn: 'আব্দুল বাসিত (মুরাত্তাল)', nameEn: 'Abdul Basit (Murattal)' },
];

export interface AudioState {
  playing: boolean;
  repeat: boolean;
  repeatTimes: number;
  repeatsLeft: number;
  reciterId: string;
  surahNumber: number;
  ayahNumber: number;
  totalAyahs: number;
  title: string;
  error: string | null;
  currentTime: number;
  duration: number;
}

type AudioListener = (state: AudioState) => void;

let audioEl: HTMLAudioElement | null = null;
const listeners = new Set<AudioListener>();

let current: AudioState = {
  playing: false,
  repeat: false,
  repeatTimes: 0,
  repeatsLeft: 0,
  reciterId: RECITERS[0].id,
  surahNumber: 0,
  ayahNumber: 0,
  totalAyahs: 0,
  title: '',
  error: null,
  currentTime: 0,
  duration: 0,
};

function notify() {
  listeners.forEach((fn) => fn({ ...current }));
}

let lastProgressNotify = 0;
function notifyProgress() {
  const now = Date.now();
  if (now - lastProgressNotify < 250) return;
  lastProgressNotify = now;
  listeners.forEach((fn) => fn({ ...current }));
}

export function getAudioState(): AudioState {
  return { ...current };
}

export function getActiveReciter(): ReciterOption {
  return RECITERS.find((r) => r.id === current.reciterId) ?? RECITERS[0];
}

export function setReciter(reciterId: string) {
  if (!RECITERS.some((r) => r.id === reciterId)) return;
  current = { ...current, reciterId, error: null };
  if (current.surahNumber > 0 && current.ayahNumber > 0) {
    const wasPlaying = current.playing;
    const el = ensureEl();
    el.src = buildRecitationUrl(current.surahNumber, current.ayahNumber, reciterId);
    if (wasPlaying) {
      el.play().catch(() => {
        current = {
          ...current,
          playing: false,
          error: 'Audio stream unavailable offline or blocked by network.',
        };
        notify();
      });
    }
  }
  notify();
}

export function isSurahPlaying(surahNumber: number): boolean {
  return current.surahNumber === surahNumber && current.playing;
}

export function subscribeAudio(fn: AudioListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function buildRecitationUrl(surah: number, ayah: number, reciterId = current.reciterId): string {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  const reciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
  // Public EveryAyah CDN (online only, user-initiated)
  return `https://everyayah.com/data/${reciter.folder}/${s}${a}.mp3`;
}

function ensureEl(): HTMLAudioElement {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'none';
    audioEl.addEventListener('ended', () => {
      if (current.surahNumber > 0 && (current.repeat || current.repeatsLeft < current.repeatTimes)) {
        if (!current.repeat) current = { ...current, repeatsLeft: current.repeatsLeft + 1 };
        playAyah(current.surahNumber, current.ayahNumber, current.totalAyahs, current.title);
      } else if (current.ayahNumber < current.totalAyahs) {
        playAyah(current.surahNumber, current.ayahNumber + 1, current.totalAyahs, current.title);
      } else {
        current = { ...current, playing: false };
        notify();
      }
    });
    audioEl.addEventListener('timeupdate', () => {
      const el = audioEl;
      if (!el) return;
      current = {
        ...current,
        currentTime: el.currentTime || 0,
        duration: Number.isFinite(el.duration) ? el.duration : current.duration,
      };
      notifyProgress();
    });
    audioEl.addEventListener('loadedmetadata', () => {
      const el = audioEl;
      if (!el) return;
      current = { ...current, duration: Number.isFinite(el.duration) ? el.duration : 0 };
      notifyProgress();
    });
    audioEl.addEventListener('error', () => {
      current = {
        ...current,
        playing: false,
        error: 'Audio stream unavailable offline or blocked by network.',
      };
      notify();
    });
  }
  return audioEl;
}

export function playAyah(surahNumber: number, ayahNumber: number, totalAyahs: number, title: string) {
  const el = ensureEl();
  const url = buildRecitationUrl(surahNumber, ayahNumber);
  const movedToNewAyah = current.surahNumber !== surahNumber || current.ayahNumber !== ayahNumber;
  current = {
    ...current,
    surahNumber,
    ayahNumber,
    totalAyahs,
    title,
    error: null,
    playing: true,
    repeatsLeft: movedToNewAyah ? 0 : current.repeatsLeft,
    currentTime: 0,
    duration: movedToNewAyah ? 0 : current.duration,
  };
  el.src = url;
  el.play().catch(() => {
    current = {
      ...current,
      playing: false,
      error: 'Unable to start audio recitation (check network or autoplay permissions).',
    };
    notify();
  });
  notify();
}

export function togglePlayPause() {
  if (!audioEl || !current.surahNumber) return;
  if (current.playing) {
    audioEl.pause();
    current = { ...current, playing: false };
  } else {
    audioEl.play().catch(() => {
      current = { ...current, playing: false, error: 'Audio stream unavailable.' };
    });
    current = { ...current, playing: true, error: null };
  }
  notify();
}

export function toggleRepeat() {
  current = { ...current, repeat: !current.repeat };
  notify();
}

/** Repeats the current ayah N times (0 turns the counter off). */
export function setRepeatTimes(times: number) {
  const safe = Math.max(0, Math.min(20, Math.round(times)));
  current = { ...current, repeatTimes: safe, repeatsLeft: 0 };
  notify();
}

export function prevAyah() {
  if (!current.surahNumber || current.ayahNumber <= 1) return;
  playAyah(current.surahNumber, current.ayahNumber - 1, current.totalAyahs, current.title);
}

export function nextAyah() {
  if (!current.surahNumber || current.ayahNumber >= current.totalAyahs) return;
  playAyah(current.surahNumber, current.ayahNumber + 1, current.totalAyahs, current.title);
}

export function stopAudio() {
  if (audioEl) {
    audioEl.pause();
    audioEl.src = '';
  }
  current = {
    ...current,
    playing: false,
    surahNumber: 0,
    ayahNumber: 0,
    title: '',
    error: null,
    currentTime: 0,
    duration: 0,
  };
  notify();
}

/** Seeks the current recitation to an absolute position in seconds. */
export function seekAudio(seconds: number) {
  if (!audioEl || !current.surahNumber) return;
  const max = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
  const next = Math.max(0, max > 0 ? Math.min(seconds, max) : seconds);
  audioEl.currentTime = next;
  current = { ...current, currentTime: next };
  notify();
}

/** Seeks by a 0..1 ratio of the track (used by the progress slider). */
export function seekAudioRatio(ratio: number) {
  if (!audioEl || !Number.isFinite(audioEl.duration)) return;
  seekAudio(audioEl.duration * Math.max(0, Math.min(1, ratio)));
}
