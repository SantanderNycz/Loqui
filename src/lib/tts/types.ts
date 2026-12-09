// TTS abstraction. The reader talks only to this interface, so the Web Speech
// implementation can later be swapped for neural voices (a server endpoint
// returning audio) without touching the UI.

export interface TTSVoice {
  id: string;
  name: string;
  lang: string;
  isDefault?: boolean;
}

export interface SpeakOptions {
  voiceId?: string;
  /** Playback rate, 0.5–2.0 (1 = normal). */
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error?: unknown) => void;
}

export interface TTSEngine {
  /** Whether this engine can run in the current environment. */
  isSupported(): boolean;
  /** Currently available voices (may be empty until voices load). */
  getVoices(): TTSVoice[];
  /** Subscribe to voice-list changes; returns an unsubscribe fn. */
  onVoicesChanged(callback: () => void): () => void;
  /** Speak a single utterance. Cancels anything currently speaking. */
  speak(text: string, options: SpeakOptions): void;
  pause(): void;
  resume(): void;
  cancel(): void;
}
