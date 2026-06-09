"use client";
import { useEffect } from "react";

interface Shortcuts {
  onPlayPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onFullscreen: () => void;
  onPip: () => void;
  onMute: () => void;
  onAdjustUp: () => void;
  onAdjustDown: () => void;
}

export function useKeyboardShortcuts(shortcuts: Shortcuts, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      switch (e.key) {
        case " ": e.preventDefault(); shortcuts.onPlayPause(); break;
        case "r": case "R": shortcuts.onReset(); break;
        case "s": case "S": shortcuts.onSkip(); break;
        case "f": case "F": shortcuts.onFullscreen(); break;
        case "p": case "P": shortcuts.onPip(); break;
        case "m": case "M": shortcuts.onMute(); break;
        case "ArrowUp": e.preventDefault(); shortcuts.onAdjustUp(); break;
        case "ArrowDown": e.preventDefault(); shortcuts.onAdjustDown(); break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcuts, enabled]);
}
