"use client";

import { useEffect } from "react";

import { type TrolleySoundEvent, useTrolleySound } from "./sound-controller";

export function SoundArrival({ event }: { event: TrolleySoundEvent }) {
  const { playSound } = useTrolleySound();

  useEffect(() => {
    playSound(event);
  }, [event, playSound]);

  return null;
}
