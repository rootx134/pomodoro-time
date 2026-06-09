"use client";
import { useRef, useCallback } from "react";

export function useBellSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const loadedRef = useRef(false);

  const load = useCallback(async () => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    try {
      ctxRef.current = new AudioContext();
      const res = await fetch("/sounds/bell.mp3");
      const arr = await res.arrayBuffer();
      bufferRef.current = await ctxRef.current.decodeAudioData(arr);
    } catch {}
  }, []);

  const play = useCallback(async (volume = 0.8) => {
    await load();
    if (!ctxRef.current || !bufferRef.current) return;
    if (ctxRef.current.state === "suspended") await ctxRef.current.resume();
    const src = ctxRef.current.createBufferSource();
    src.buffer = bufferRef.current;
    const gain = ctxRef.current.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(ctxRef.current.destination);
    src.start();
  }, [load]);

  return { play, load };
}
