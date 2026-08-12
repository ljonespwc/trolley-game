"use client";

import { SpeakerHigh } from "@phosphor-icons/react/dist/csr/SpeakerHigh";
import { SpeakerSlash } from "@phosphor-icons/react/dist/csr/SpeakerSlash";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import styles from "./trolley.module.css";

export const SOUND_PREFERENCE_KEY = "trolley-sound-enabled-v1";
const SOUND_PREFERENCE_EVENT = "trolley:sound-preference";
let volatileSoundPreference: boolean | null = null;

export type TrolleySoundEvent =
  | "scenario-door"
  | "timer-tick"
  | "urgent-timer-tick"
  | "overtime-threshold"
  | "option-selected"
  | "warmup-answer"
  | "selection-changed"
  | "progress-trolley"
  | "next-dilemma"
  | "ai-commentary-arrival"
  | "invitation-sent"
  | "comparison-ready"
  | "title-trolley-bells";

export type TrolleySoundLoop =
  | "ai-checkpoint"
  | "scenario-tension-high"
  | "scenario-tension-social"
  | "reveal-music";

const SOUND_ASSETS: Record<TrolleySoundEvent, { gain: number; src: string }> = {
  "scenario-door": {
    gain: 0.62,
    src: "/assets/audio/sfx/trolley-snd-001-scenario-door-open.mp3",
  },
  "timer-tick": {
    gain: 0.18,
    src: "/assets/audio/sfx/trolley-snd-002-standard-timer-tick.mp3",
  },
  "urgent-timer-tick": {
    gain: 0.14,
    src: "/assets/audio/sfx/trolley-snd-003-urgent-timer-tick.mp3",
  },
  "overtime-threshold": {
    gain: 0.25,
    src: "/assets/audio/sfx/trolley-snd-004-overtime-threshold.mp3",
  },
  "option-selected": {
    gain: 0.3,
    src: "/assets/audio/sfx/trolley-snd-005-option-selected.mp3",
  },
  "warmup-answer": {
    gain: 0.18,
    src: "/assets/audio/sfx/trolley-snd-005-option-selected.mp3",
  },
  "selection-changed": {
    gain: 0.25,
    src: "/assets/audio/sfx/trolley-snd-006-selection-changed.mp3",
  },
  "progress-trolley": {
    gain: 0.46,
    src: "/assets/audio/sfx/trolley-snd-009-next-dilemma-trolley-bell.mp3",
  },
  "next-dilemma": {
    gain: 0.56,
    src: "/assets/audio/sfx/trolley-snd-007-choice-locked.mp3",
  },
  "ai-commentary-arrival": {
    gain: 0.24,
    src: "/assets/audio/sfx/trolley-snd-014-ai-commentary-arrival.mp3",
  },
  "invitation-sent": {
    gain: 0.38,
    src: "/assets/audio/sfx/trolley-snd-015-invitation-sent.mp3",
  },
  "comparison-ready": {
    gain: 0.32,
    src: "/assets/audio/sfx/trolley-snd-016-comparison-ready.mp3",
  },
  "title-trolley-bells": {
    gain: 0.38,
    src: "/assets/audio/sfx/trolley-snd-022-title-trolley-bells.mp3",
  },
};

const SOUND_LOOPS: Record<TrolleySoundLoop, { gain: number; src: string }> = {
  "ai-checkpoint": {
    gain: 0.14,
    src: "/assets/audio/sfx/trolley-snd-010-ai-checkpoint-processing.mp3",
  },
  "scenario-tension-high": {
    gain: 0.11,
    src: "/assets/audio/sfx/trolley-snd-011-scenario-tension-bed.mp3",
  },
  "scenario-tension-social": {
    gain: 0.14,
    src: "/assets/audio/sfx/trolley-snd-018-social-stakes-tension-bed.mp3",
  },
  "reveal-music": {
    gain: 0.08,
    src: "/assets/audio/sfx/trolley-snd-012-reveal-waiting-room-music.mp3",
  },
};

type SoundControllerValue = {
  enabled: boolean;
  playSound: (event: TrolleySoundEvent) => void;
  startLoop: (loop: TrolleySoundLoop) => void;
  stopLoop: (loop?: TrolleySoundLoop) => void;
  toggleSound: () => void;
};

const silentController: SoundControllerValue = {
  enabled: true,
  playSound: () => undefined,
  startLoop: () => undefined,
  stopLoop: () => undefined,
  toggleSound: () => undefined,
};

const SoundControllerContext = createContext<SoundControllerValue>(silentController);

function subscribeToSoundPreference(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SOUND_PREFERENCE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SOUND_PREFERENCE_EVENT, onStoreChange);
  };
}

function readSoundPreference() {
  try {
    return window.localStorage.getItem(SOUND_PREFERENCE_KEY) !== "false";
  } catch {
    return volatileSoundPreference ?? true;
  }
}

export function SoundControllerProvider({ children }: { children: React.ReactNode }) {
  const enabled = useSyncExternalStore(subscribeToSoundPreference, readSoundPreference, () => true);
  const enabledRef = useRef(true);
  const audioContextRef = useRef<AudioContext | null>(null);
  const bufferCacheRef = useRef(new Map<string, Promise<AudioBuffer>>());
  const activeSourcesRef = useRef(new Set<AudioBufferSourceNode>());
  const activeLoopRef = useRef<{
    gain: GainNode;
    loop: TrolleySoundLoop;
    source: AudioBufferSourceNode;
  } | null>(null);
  const desiredLoopRef = useRef<TrolleySoundLoop | null>(null);
  const startLoopRef = useRef<(loop: TrolleySoundLoop) => void>(() => undefined);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const stopActiveLoop = useCallback(() => {
    const activeLoop = activeLoopRef.current;
    if (!activeLoop) return;
    activeLoopRef.current = null;
    try {
      const now = activeLoop.gain.context.currentTime;
      activeLoop.gain.gain.cancelScheduledValues(now);
      activeLoop.gain.gain.setValueAtTime(activeLoop.gain.gain.value, now);
      activeLoop.gain.gain.linearRampToValueAtTime(0, now + 0.18);
      activeLoop.source.stop(now + 0.2);
    } catch {
      // A loop that has already stopped needs no further cleanup.
    }
  }, []);

  const stopActiveSounds = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // A source that has already ended needs no further cleanup.
      }
    }
    activeSourcesRef.current.clear();
    stopActiveLoop();
  }, [stopActiveLoop]);

  const loadBuffer = useCallback((context: AudioContext, src: string) => {
    let bufferPromise = bufferCacheRef.current.get(src);
    if (!bufferPromise) {
      bufferPromise = fetch(src)
        .then((response) => {
          if (!response.ok) throw new Error(`Audio request failed: ${response.status}`);
          return response.arrayBuffer();
        })
        .then((data) => context.decodeAudioData(data));
      bufferCacheRef.current.set(src, bufferPromise);
    }
    return bufferPromise;
  }, []);

  const unlockAudio = useCallback(() => {
    if (!enabledRef.current) return;
    try {
      const context = audioContextRef.current ?? new AudioContext();
      audioContextRef.current = context;
      if (context.state === "closed") return;
      void (async () => {
        if (context.state !== "running") await context.resume();
        const desiredLoop = desiredLoopRef.current;
        if (desiredLoop) startLoopRef.current(desiredLoop);
      })().catch(() => undefined);
    } catch {
      // Sound is enhancement only; gameplay must remain available when audio initialization fails.
    }
  }, []);

  useEffect(() => {
    const unlockFromPointer = () => unlockAudio();
    const unlockFromKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") unlockAudio();
    };
    document.addEventListener("pointerdown", unlockFromPointer, { capture: true });
    document.addEventListener("keydown", unlockFromKeyboard, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", unlockFromPointer, { capture: true });
      document.removeEventListener("keydown", unlockFromKeyboard, { capture: true });
      desiredLoopRef.current = null;
      stopActiveSounds();
      void audioContextRef.current?.close();
    };
  }, [stopActiveSounds, unlockAudio]);

  const playSound = useCallback((event: TrolleySoundEvent) => {
    if (!enabledRef.current || document.visibilityState !== "visible") return;
    const context = audioContextRef.current;
    if (!context || context.state !== "running") return;

    const asset = SOUND_ASSETS[event];
    const bufferPromise = loadBuffer(context, asset.src);

    void bufferPromise.then((buffer) => {
      if (!enabledRef.current || document.visibilityState !== "visible" || context.state !== "running") return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = asset.gain;
      source.buffer = buffer;
      source.connect(gain).connect(context.destination);
      activeSourcesRef.current.add(source);
      source.addEventListener("ended", () => activeSourcesRef.current.delete(source), { once: true });
      source.start();
    }).catch(() => {
      bufferCacheRef.current.delete(asset.src);
    });
  }, [loadBuffer]);

  const startLoop = useCallback((loop: TrolleySoundLoop) => {
    desiredLoopRef.current = loop;
    if (!enabledRef.current || document.visibilityState !== "visible") return;
    const context = audioContextRef.current;
    if (!context || context.state === "closed" || activeLoopRef.current?.loop === loop) return;

    const asset = SOUND_LOOPS[loop];
    void (async () => {
      if (context.state !== "running") await context.resume();
      const buffer = await loadBuffer(context, asset.src);
      if (
        desiredLoopRef.current !== loop
        || !enabledRef.current
        || document.visibilityState !== "visible"
        || context.state !== "running"
        || activeLoopRef.current?.loop === loop
      ) return;
      stopActiveLoop();
      const source = context.createBufferSource();
      const gain = context.createGain();
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(asset.gain, now + 0.35);
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain).connect(context.destination);
      activeLoopRef.current = { gain, loop, source };
      source.addEventListener("ended", () => {
        if (activeLoopRef.current?.source === source) activeLoopRef.current = null;
      }, { once: true });
      source.start();
    })().catch(() => {
      bufferCacheRef.current.delete(asset.src);
    });
  }, [loadBuffer, stopActiveLoop]);

  const stopLoop = useCallback((loop?: TrolleySoundLoop) => {
    if (loop && desiredLoopRef.current !== loop) return;
    desiredLoopRef.current = null;
    if (!loop || activeLoopRef.current?.loop === loop) stopActiveLoop();
  }, [stopActiveLoop]);

  useEffect(() => {
    startLoopRef.current = startLoop;
  }, [startLoop]);

  useEffect(() => {
    const syncLoopToVisibility = () => {
      if (document.visibilityState !== "visible") {
        stopActiveSounds();
        return;
      }
      const desiredLoop = desiredLoopRef.current;
      if (desiredLoop) startLoop(desiredLoop);
    };
    document.addEventListener("visibilitychange", syncLoopToVisibility);
    return () => document.removeEventListener("visibilitychange", syncLoopToVisibility);
  }, [startLoop, stopActiveSounds]);

  const toggleSound = useCallback(() => {
    const nextEnabled = !enabledRef.current;
    enabledRef.current = nextEnabled;
    volatileSoundPreference = nextEnabled;
    try {
      window.localStorage.setItem(SOUND_PREFERENCE_KEY, String(nextEnabled));
    } catch {
      // The in-memory preference still applies when browser storage is unavailable.
    }
    window.dispatchEvent(new Event(SOUND_PREFERENCE_EVENT));
    if (nextEnabled) {
      unlockAudio();
      const desiredLoop = desiredLoopRef.current;
      if (desiredLoop) window.setTimeout(() => startLoop(desiredLoop), 0);
    } else stopActiveSounds();
  }, [startLoop, stopActiveSounds, unlockAudio]);

  const value = useMemo(
    () => ({ enabled, playSound, startLoop, stopLoop, toggleSound }),
    [enabled, playSound, startLoop, stopLoop, toggleSound],
  );
  return <SoundControllerContext.Provider value={value}>{children}</SoundControllerContext.Provider>;
}

export function useTrolleySound() {
  return useContext(SoundControllerContext);
}

export function SoundToggle() {
  const { enabled, toggleSound } = useTrolleySound();
  return (
    <button
      aria-label={enabled ? "Turn sound off" : "Turn sound on"}
      aria-pressed={enabled}
      className={styles.soundToggle}
      onClick={toggleSound}
      type="button"
    >
      {enabled ? <SpeakerHigh aria-hidden="true" size={17} weight="fill" /> : <SpeakerSlash aria-hidden="true" size={17} weight="fill" />}
      <span>Sound {enabled ? "on" : "off"}</span>
    </button>
  );
}
