import type { SpeakOptions, TTSEngine, TTSVoice } from "./types";

/** TTS engine backed by the browser's Web Speech API (free, on-device). */
export class WebSpeechEngine implements TTSEngine {
  private synth: SpeechSynthesis | null =
    typeof window !== "undefined" && "speechSynthesis" in window
      ? window.speechSynthesis
      : null;

  isSupported(): boolean {
    return this.synth !== null && typeof SpeechSynthesisUtterance !== "undefined";
  }

  getVoices(): TTSVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices().map((v) => ({
      id: v.voiceURI,
      name: v.name,
      lang: v.lang,
      isDefault: v.default,
    }));
  }

  onVoicesChanged(callback: () => void): () => void {
    if (!this.synth) return () => {};
    this.synth.addEventListener("voiceschanged", callback);
    return () => this.synth?.removeEventListener("voiceschanged", callback);
  }

  speak(text: string, options: SpeakOptions): void {
    if (!this.synth) {
      options.onError?.(new Error("Web Speech API not supported"));
      return;
    }
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (options.voiceId) {
      const match = this.synth
        .getVoices()
        .find((v) => v.voiceURI === options.voiceId);
      if (match) {
        utterance.voice = match;
        utterance.lang = match.lang;
      }
    }
    utterance.rate = clampRate(options.rate ?? 1);
    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = (e) => {
      // "interrupted"/"canceled" fire on normal cancel(); don't treat as errors.
      if (e.error === "interrupted" || e.error === "canceled") return;
      options.onError?.(e);
    };

    this.synth.speak(utterance);
  }

  pause(): void {
    this.synth?.pause();
  }

  resume(): void {
    this.synth?.resume();
  }

  cancel(): void {
    this.synth?.cancel();
  }
}

function clampRate(rate: number): number {
  return Math.min(2, Math.max(0.5, rate));
}
