import type { TTSEngine } from "./types";
import { WebSpeechEngine } from "./webspeech";

export type { TTSEngine, TTSVoice, SpeakOptions } from "./types";

let engine: TTSEngine | null = null;

/**
 * Returns the active TTS engine (singleton). Today this is the Web Speech
 * engine; to adopt neural voices later, construct a different engine here
 * behind the same `TTSEngine` interface.
 */
export function getTTSEngine(): TTSEngine {
  if (!engine) engine = new WebSpeechEngine();
  return engine;
}
