export interface TtsVoice {
  id: string;
  label: string;
  lang: string;
  isBengali: boolean;
}

export interface TtsState {
  supported: boolean;
  speaking: boolean;
  paused: boolean;
  rate: number;
  voiceId: string;
  voices: TtsVoice[];
  sleepMinutes: number | null;
  sleepRemainingSec: number | null;
  currentTitle: string;
  chunkIndex: number;
  chunkCount: number;
}

type Listener = (state: TtsState) => void;

const listeners = new Set<Listener>();
let sleepTimer: number | null = null;
let sleepInterval: number | null = null;

const state: TtsState = {
  supported: typeof window !== 'undefined' && 'speechSynthesis' in window,
  speaking: false,
  paused: false,
  rate: 1,
  voiceId: '',
  voices: [],
  sleepMinutes: null,
  sleepRemainingSec: null,
  currentTitle: '',
  chunkIndex: 0,
  chunkCount: 0,
};

function emit() {
  const snapshot = { ...state, voices: [...state.voices] };
  listeners.forEach((fn) => fn(snapshot));
}

export function subscribeTts(fn: Listener): () => void {
  listeners.add(fn);
  fn({ ...state, voices: [...state.voices] });
  return () => listeners.delete(fn);
}

export function getTtsState(): TtsState {
  return { ...state, voices: [...state.voices] };
}

function classify(voice: SpeechSynthesisVoice): TtsVoice {
  const isBengali = voice.lang.toLowerCase().startsWith('bn');
  return {
    id: voice.voiceURI,
    label: `${voice.name} (${voice.lang})`,
    lang: voice.lang,
    isBengali,
  };
}

export function loadVoices(): TtsVoice[] {
  if (!state.supported) return [];
  const all = window.speechSynthesis.getVoices().map(classify);
  const bengali = all.filter((v) => v.isBengali);
  const rest = all.filter((v) => !v.isBengali).slice(0, 6);
  state.voices = [...bengali, ...rest];
  if (!state.voiceId && state.voices.length > 0) {
    state.voiceId = (bengali[0] ?? state.voices[0]).id;
  }
  emit();
  return state.voices;
}

if (state.supported) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => loadVoices());
}

export function setTtsVoice(id: string) {
  state.voiceId = id;
  emit();
}

export function setTtsRate(rate: number) {
  state.rate = rate;
  if (state.speaking && !state.paused && chunks.length > 0) {
    // SpeechSynthesis cannot change rate mid-utterance; restart the current chunk instead.
    utteranceToken += 1;
    window.speechSynthesis.cancel();
    speakCurrentChunk();
  }
  emit();
}

let lastText: { title: string; text: string; lang?: string } | null = null;
/** Optional BCP-47 prefix ('bn', 'en', ...) that overrides the saved voice for one narration. */
let langHint: string | null = null;
let chunks: string[] = [];
let utteranceToken = 0;

/** Splits long reader text into sentence-sized chunks so progress can be tracked. */
function chunkText(text: string): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const pieces = clean.match(/[^.।!?]+[.।!?]*/g) ?? [clean];
  const out: string[] = [];
  let buffer = '';
  for (const raw of pieces) {
    const piece = raw.trim();
    if (!piece) continue;
    if (buffer && (buffer.length + piece.length) > 220) {
      out.push(buffer);
      buffer = piece;
    } else {
      buffer = buffer ? `${buffer} ${piece}` : piece;
    }
  }
  if (buffer.trim()) out.push(buffer.trim());
  return out;
}

function finishSpeaking() {
  state.speaking = false;
  state.paused = false;
  state.chunkIndex = 0;
  state.chunkCount = 0;
  clearSleepTimer();
  emit();
}

function speakCurrentChunk() {
  const chunk = chunks[state.chunkIndex];
  if (!chunk) {
    finishSpeaking();
    return;
  }
  const token = utteranceToken;
  const utterance = new SpeechSynthesisUtterance(chunk);
  const nativeVoices = window.speechSynthesis.getVoices();
  const hinted = langHint ? nativeVoices.find((v) => v.lang.toLowerCase().startsWith(langHint as string)) : undefined;
  const voice = state.voices.find((v) => v.id === state.voiceId);
  const native = hinted ?? (voice ? nativeVoices.find((v) => v.voiceURI === voice.id) : undefined);
  if (native) utterance.voice = native;
  if (native) utterance.lang = native.lang;
  else if (voice) utterance.lang = voice.lang;
  else utterance.lang = langHint === 'en' ? 'en-US' : 'bn-BD';
  utterance.rate = state.rate;
  utterance.onstart = () => {
    if (token !== utteranceToken) return;
    state.speaking = true;
    state.paused = false;
    emit();
  };
  utterance.onend = () => {
    if (token !== utteranceToken) return;
    if (state.chunkIndex >= chunks.length - 1) {
      finishSpeaking();
      return;
    }
    state.chunkIndex += 1;
    emit();
    speakCurrentChunk();
  };
  utterance.onerror = () => {
    if (token !== utteranceToken) return;
    finishSpeaking();
  };
  window.speechSynthesis.speak(utterance);
}

export function speak(title: string, text: string, hint?: string) {
  if (!state.supported || !text.trim()) return;
  langHint = hint ?? null;
  lastText = { title, text, lang: hint };
  utteranceToken += 1;
  window.speechSynthesis.cancel();
  chunks = chunkText(text);
  if (chunks.length === 0) return;
  state.currentTitle = title;
  state.chunkIndex = 0;
  state.chunkCount = chunks.length;
  speakCurrentChunk();
  emit();
}

/** Jumps `delta` chunks forward (positive) or backward (negative). */
export function skipTtsChunk(delta: number) {
  if (!chunks.length) return;
  const next = Math.max(0, Math.min(chunks.length - 1, state.chunkIndex + delta));
  utteranceToken += 1;
  window.speechSynthesis.cancel();
  state.chunkIndex = next;
  speakCurrentChunk();
  emit();
}

export function restartTts() {
  if (!lastText) return;
  speak(lastText.title, lastText.text, lastText.lang);
}

export function pauseTts() {
  if (!state.supported) return;
  window.speechSynthesis.pause();
  state.paused = true;
  emit();
}

export function resumeTts() {
  if (!state.supported) return;
  window.speechSynthesis.resume();
  state.paused = false;
  emit();
}

export function stopTts() {
  if (!state.supported) return;
  utteranceToken += 1;
  window.speechSynthesis.cancel();
  chunks = [];
  state.speaking = false;
  state.paused = false;
  state.chunkIndex = 0;
  state.chunkCount = 0;
  clearSleepTimer();
  emit();
}

export function clearSleepTimer() {
  if (sleepTimer !== null) window.clearTimeout(sleepTimer);
  if (sleepInterval !== null) window.clearInterval(sleepInterval);
  sleepTimer = null;
  sleepInterval = null;
  state.sleepMinutes = null;
  state.sleepRemainingSec = null;
}

export function startSleepTimer(minutes: number) {
  clearSleepTimer();
  state.sleepMinutes = minutes;
  state.sleepRemainingSec = minutes * 60;
  emit();
  sleepInterval = window.setInterval(() => {
    if (state.sleepRemainingSec === null) return;
    state.sleepRemainingSec -= 1;
    if (state.sleepRemainingSec <= 0) {
      pauseTts();
      clearSleepTimer();
    }
    emit();
  }, 1000);
  sleepTimer = window.setTimeout(() => {
    pauseTts();
    clearSleepTimer();
  }, minutes * 60 * 1000);
}
