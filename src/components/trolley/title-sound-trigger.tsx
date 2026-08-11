"use client";

import { useEffect } from "react";

import { useTrolleySound } from "./sound-controller";

export const TITLE_SOUND_SESSION_KEY = "trolley-title-sound-played-v1";
let volatileTitleSoundPlayed = false;

function titleSoundAlreadyPlayed() {
  try {
    return window.sessionStorage.getItem(TITLE_SOUND_SESSION_KEY) === "true";
  } catch {
    return volatileTitleSoundPlayed;
  }
}

function rememberTitleSoundPlayed() {
  volatileTitleSoundPlayed = true;
  try {
    window.sessionStorage.setItem(TITLE_SOUND_SESSION_KEY, "true");
  } catch {
    // The in-memory fallback still prevents repeats during this page session.
  }
}

export function TitleSoundTrigger() {
  const { playSound } = useTrolleySound();

  useEffect(() => {
    if (titleSoundAlreadyPlayed()) return;
    let requested = false;

    const removeListeners = () => {
      document.removeEventListener("pointerdown", requestPlay, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
    const requestPlay = () => {
      if (requested) return;
      requested = true;
      rememberTitleSoundPlayed();
      removeListeners();
      window.setTimeout(() => playSound("title-trolley-bells"), 60);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") requestPlay();
    };

    document.addEventListener("pointerdown", requestPlay, true);
    document.addEventListener("keydown", onKeyDown, true);
    return removeListeners;
  }, [playSound]);

  return null;
}
