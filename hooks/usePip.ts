"use client";
import { useState, useRef, useCallback, useEffect } from "react";

declare global {
  interface Window {
    documentPictureInPicture?: {
      requestWindow(opts: { width: number; height: number }): Promise<Window>;
      window: Window | null;
    };
  }
}

/**
 * True Document Picture-in-Picture: opens an OS-level window that floats above
 * all other windows. We do NOT move the YouTube iframe (that would break it);
 * instead the caller portals lightweight content (the clock + an image
 * background) into pipWindow.document.body.
 */
export function usePip() {
  const isSupported =
    typeof window !== "undefined" && "documentPictureInPicture" in window;

  const [isActive, setIsActive] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const pipWindowRef = useRef<Window | null>(null);

  const cleanup = useCallback(() => {
    setIsActive(false);
    setPipWindow(null);
    pipWindowRef.current = null;
  }, []);

  const enter = useCallback(async () => {
    if (isActive || !isSupported || !window.documentPictureInPicture) return;
    try {
      const w = await window.documentPictureInPicture.requestWindow({ width: 400, height: 280 });
      pipWindowRef.current = w;
      document.querySelectorAll("link[rel='stylesheet'], style").forEach((el) => {
        w.document.head.appendChild(el.cloneNode(true));
      });
      w.document.body.style.cssText =
        "margin:0;padding:0;overflow:hidden;width:100vw;height:100vh;position:relative;background:#000;";
      w.addEventListener("pagehide", cleanup);
      setPipWindow(w);
      setIsActive(true);
    } catch (e) {
      console.error("Document PiP failed", e);
    }
  }, [isActive, isSupported, cleanup]);

  const exit = useCallback(() => {
    if (pipWindowRef.current) { try { pipWindowRef.current.close(); } catch {} }
    cleanup();
  }, [cleanup]);

  useEffect(() => {
    return () => { if (pipWindowRef.current) { try { pipWindowRef.current.close(); } catch {} } };
  }, []);

  return { isSupported, isActive, pipWindow, enter, exit };
}
