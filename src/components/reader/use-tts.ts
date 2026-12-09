"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { getTTSEngine, type TTSVoice } from "@/lib/tts";
import type { Chapter } from "@/lib/types";

export type PlaybackState = "stopped" | "playing" | "paused";

interface UseTTSArgs {
  chapters: Chapter[];
  bookId: string;
  initialChapter: number;
  initialSentence: number;
  /** BCP-47 language of the book content, used to preselect a voice. */
  lang: string;
}

function pickDefaultVoice(
  voices: TTSVoice[],
  lang: string,
): TTSVoice | undefined {
  const base = lang.split("-")[0].toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(base)) ??
    voices.find((v) => v.isDefault) ??
    voices[0]
  );
}

export function useTTS({
  chapters,
  bookId,
  initialChapter,
  initialSentence,
  lang,
}: UseTTSArgs) {
  const engine = getTTSEngine();
  // Resolve support via an external store so SSR and the first client paint
  // agree (optimistic `true` on the server), avoiding a hydration mismatch.
  const supported = useSyncExternalStore(
    () => () => {},
    () => engine.isSupported(),
    () => true,
  );
  const [voices, setVoices] = useState<TTSVoice[]>([]);
  const [voiceId, setVoiceIdState] = useState<string | undefined>(undefined);
  const [rate, setRateState] = useState(1);
  const [chapter, setChapter] = useState(
    Math.min(initialChapter, Math.max(0, chapters.length - 1)),
  );
  const [sentence, setSentence] = useState(initialSentence);
  const [state, setState] = useState<PlaybackState>("stopped");

  // Refs mirror state so playback callbacks always read fresh values.
  const chapterRef = useRef(chapter);
  const sentenceRef = useRef(sentence);
  const rateRef = useRef(rate);
  const voiceRef = useRef(voiceId);
  const stateRef = useRef(state);

  // Mirror state into refs after each commit so playback callbacks (which
  // outlive a render) always read the latest values.
  useEffect(() => {
    chapterRef.current = chapter;
    sentenceRef.current = sentence;
    rateRef.current = rate;
    voiceRef.current = voiceId;
    stateRef.current = state;
  });

  const stepRef = useRef<() => void>(() => {});

  // Load voices (may arrive asynchronously).
  useEffect(() => {
    if (!supported) return;
    const load = () => {
      const v = engine.getVoices();
      setVoices(v);
      setVoiceIdState((prev) => prev ?? pickDefaultVoice(v, lang)?.id);
    };
    load();
    return engine.onVoicesChanged(load);
  }, [supported, engine, lang]);

  const finish = useCallback(() => {
    setState("stopped");
    stateRef.current = "stopped";
    engine.cancel();
  }, [engine]);

  // The playback loop: speak the current sentence, advance on end.
  // Reassigned after every commit so it closes over the latest `chapters`/`finish`.
  useEffect(() => {
    stepRef.current = () => {
    let ch = chapters[chapterRef.current];
    if (!ch) return finish();

    // Past the end of a chapter → move to the next one.
    if (sentenceRef.current >= ch.sentences.length) {
      const nextC = chapterRef.current + 1;
      if (nextC >= chapters.length) return finish();
      chapterRef.current = nextC;
      setChapter(nextC);
      sentenceRef.current = 0;
      setSentence(0);
      ch = chapters[nextC];
    }

    const text = ch.sentences[sentenceRef.current];
    setState("playing");
    stateRef.current = "playing";
    engine.speak(text, {
      voiceId: voiceRef.current,
      rate: rateRef.current,
      onEnd: () => {
        if (stateRef.current !== "playing") return;
        sentenceRef.current += 1;
        setSentence(sentenceRef.current);
        stepRef.current();
      },
      onError: () => finish(),
    });
    };
  });

  // Keep-alive: Chrome's speechSynthesis can self-pause; nudge it while playing.
  useEffect(() => {
    if (state !== "playing") return;
    const id = window.setInterval(() => engine.resume(), 10000);
    return () => window.clearInterval(id);
  }, [state, engine]);

  const play = useCallback(() => {
    if (!supported) return;
    if (stateRef.current === "paused") {
      engine.resume();
      setState("playing");
      stateRef.current = "playing";
      return;
    }
    stepRef.current();
  }, [engine, supported]);

  const pause = useCallback(() => {
    engine.pause();
    setState("paused");
    stateRef.current = "paused";
  }, [engine]);

  const stop = useCallback(() => {
    finish();
  }, [finish]);

  const jumpTo = useCallback(
    (c: number, s: number) => {
      const wasPlaying = stateRef.current === "playing";
      engine.cancel();
      chapterRef.current = c;
      sentenceRef.current = s;
      setChapter(c);
      setSentence(s);
      if (wasPlaying) {
        stepRef.current();
      } else {
        setState("stopped");
        stateRef.current = "stopped";
      }
    },
    [engine],
  );

  const next = useCallback(() => {
    const c = Math.min(chapterRef.current + 1, chapters.length - 1);
    jumpTo(c, 0);
  }, [chapters.length, jumpTo]);

  const prev = useCallback(() => {
    const c = Math.max(chapterRef.current - 1, 0);
    jumpTo(c, 0);
  }, [jumpTo]);

  const setRate = useCallback(
    (r: number) => {
      setRateState(r);
      rateRef.current = r;
      // Re-speak current sentence at the new rate if mid-playback.
      if (stateRef.current === "playing") stepRef.current();
    },
    [],
  );

  const setVoice = useCallback(
    (id: string) => {
      setVoiceIdState(id);
      voiceRef.current = id;
      if (stateRef.current === "playing") stepRef.current();
    },
    [],
  );

  // Persist progress (debounced) whenever position changes.
  const saveTimer = useRef<number | null>(null);
  const saveProgress = useCallback(() => {
    void fetch(`/api/books/${bookId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        currentChapter: chapterRef.current,
        currentSentence: sentenceRef.current,
      }),
    }).catch(() => {});
  }, [bookId]);

  useEffect(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(saveProgress, 1500);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [chapter, sentence, saveProgress]);

  // Save on tab hide / unmount, and stop speech on unmount.
  useEffect(() => {
    const onHide = () => saveProgress();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      saveProgress();
      engine.cancel();
    };
  }, [saveProgress, engine]);

  return {
    supported,
    voices,
    voiceId,
    rate,
    chapter,
    sentence,
    state,
    play,
    pause,
    stop,
    next,
    prev,
    jumpTo,
    setRate,
    setVoice,
  };
}
