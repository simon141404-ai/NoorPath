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
  if (state.speaking && !state.paused) {
    // SpeechSynthesis cannot change rate mid-utterance; restarting is the reliable path.
    const last = lastText;
    if (last) speak(last.title, last.text);
  }
  emit();
}

let lastText: { title: string; text: string } | null = null;

export function speak(title: string, text: string) {
  if (!state.supported || !text.trim()) return;
  lastText = { title, text };
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 30000));
  const voice = state.voices.find((v) => v.id === state.voiceId);
  if (voice) {
    const native = window.speechSynthesis.getVoices().find((v) => v.voiceURI === voice.id);
    if (native) utterance.voice = native;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = 'bn-BD';
  }
  utterance.rate = state.rate;
  utterance.onstart = () => {
    state.speaking = true;
    state.paused = false;
    state.currentTitle = title;
    emit();
  };
  utterance.onend = () => {
    state.speaking = false;
    state.paused = false;
    clearSleepTimer();
    emit();
  };
  utterance.onerror = () => {
    state.speaking = false;
    state.paused = false;
    emit();
  };
  window.speechSynthesis.speak(utterance);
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
  window.speechSynthesis.cancel();
  state.speaking = false;
  state.paused = false;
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
