import type { Language } from '../types';
import { requestSarvamTts } from '../services/api';

export type SpeechPlaybackState = 'idle' | 'speaking' | 'paused';

const LANG_LOCALE: Record<Language, string> = {
  kn: 'kn-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

let currentAudio: HTMLAudioElement | null = null;
let lastSpokenText = '';
let lastSpokenLang: Language = 'en';
let muted = false;
let stateListeners: ((state: SpeechPlaybackState) => void)[] = [];

function notifyState(state: SpeechPlaybackState) {
  stateListeners.forEach((cb) => cb(state));
}

export function subscribeSpeechState(cb: (state: SpeechPlaybackState) => void): () => void {
  stateListeners.push(cb);
  return () => {
    stateListeners = stateListeners.filter((l) => l !== cb);
  };
}

export function setSpeechMuted(val: boolean) {
  muted = val;
  if (val) {
    stopSpeaking();
  }
}

export function isSpeechMuted(): boolean {
  return muted;
}

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  notifyState('idle');
}

export function pauseSpeaking() {
  if (currentAudio && !currentAudio.paused) {
    currentAudio.pause();
    notifyState('paused');
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    notifyState('paused');
  }
}

export function resumeSpeaking() {
  if (currentAudio && currentAudio.paused) {
    currentAudio.play().catch(() => {});
    notifyState('speaking');
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    notifyState('speaking');
  }
}

export async function replayLastSpeech() {
  if (!lastSpokenText) return;
  await speakText(lastSpokenText, lastSpokenLang);
}

export async function speakText(text: string, language: Language): Promise<void> {
  if (!text.trim()) return;
  lastSpokenText = text;
  lastSpokenLang = language;

  if (muted) {
    notifyState('idle');
    return;
  }

  stopSpeaking();
  notifyState('speaking');

  // 1. Try Sarvam AI TTS on backend if configured
  const sarvam = await requestSarvamTts(text, language);
  if (!sarvam.fallback && sarvam.audioBase64) {
    try {
      const audio = new Audio(`data:audio/wav;base64,${sarvam.audioBase64}`);
      currentAudio = audio;
      audio.onended = () => {
        currentAudio = null;
        notifyState('idle');
      };
      audio.onerror = () => {
        currentAudio = null;
        speakWithBrowserSynthesis(text, language);
      };
      await audio.play();
      return;
    } catch {
      currentAudio = null;
    }
  }

  // 2. Browser Web Speech API fallback (kn-IN / hi-IN / en-IN)
  speakWithBrowserSynthesis(text, language);
}

function speakWithBrowserSynthesis(text: string, language: Language) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    notifyState('idle');
    return;
  }
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLocale = LANG_LOCALE[language] || 'en-IN';
    utterance.lang = targetLocale;
    utterance.rate = 0.98;

    const voices = synth.getVoices();
    const exact = voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase());
    const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(language));
    if (exact || prefix) {
      utterance.voice = exact || prefix || null;
    }

    utterance.onend = () => notifyState('idle');
    utterance.onerror = () => notifyState('idle');
    synth.speak(utterance);
  } catch {
    notifyState('idle');
  }
}

export interface RecognitionController {
  stop: () => void;
}

export function startSpeechRecognition(params: {
  language: Language;
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (reason: 'denied' | 'unsupported' | 'network' | 'aborted') => void;
  onEnd: () => void;
}): RecognitionController | null {
  if (typeof window === 'undefined') {
    params.onError('unsupported');
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!SpeechRec) {
    params.onError('unsupported');
    return null;
  }

  // Interruption: immediately stop speaking when user starts speaking
  stopSpeaking();

  const recognition = new SpeechRec();
  recognition.lang = LANG_LOCALE[params.language] || 'en-IN';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: SpeechRecognitionEventLike) => {
    let finalText = '';
    let interimText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalText += res[0].transcript;
      } else {
        interimText += res[0].transcript;
      }
    }
    if (finalText.trim()) {
      params.onResult(finalText.trim(), true);
    } else if (interimText.trim()) {
      params.onResult(interimText.trim(), false);
    }
  };

  recognition.onerror = (ev: { error?: string }) => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
      params.onError('denied');
    } else if (ev.error === 'aborted') {
      params.onError('aborted');
    } else {
      params.onError('network');
    }
  };

  recognition.onend = () => {
    params.onEnd();
  };

  try {
    recognition.start();
  } catch {
    params.onError('denied');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string };
    };
  };
}
