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

export function usePip() {
  const isSupported =
    typeof window !== "undefined" && "documentPictureInPicture" in window;

  const [isActive, setIsActive] = useState(false);
  const [isCssMode, setIsCssMode] = useState(false);
  const pipWindowRef = useRef<Window | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mainSlotRef = useRef<HTMLDivElement | null>(null);

  const returnToMain = useCallback(() => {
    if (!containerRef.current || !mainSlotRef.current) return;
    mainSlotRef.current.appendChild(containerRef.current);
    setIsActive(false);
    pipWindowRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      if (pipWindowRef.current) {
        try { pipWindowRef.current.close(); } catch {}
      }
    };
  }, []);

  const enterDocPip = useCallback(async () => {
    if (!window.documentPictureInPicture || !containerRef.current) return;
    try {
      const pipWin = await window.documentPictureInPicture.requestWindow({
        width: 480,
        height: 270,
      });
      pipWindowRef.current = pipWin;

      // copy stylesheets
      document.querySelectorAll("link[rel='stylesheet'], style").forEach((el) => {
        pipWin.document.head.appendChild(el.cloneNode(true));
      });

      pipWin.document.body.style.cssText = "margin:0;padding:0;background:#000;overflow:hidden;";
      pipWin.document.body.appendChild(containerRef.current);

      pipWin.addEventListener("pagehide", returnToMain);
      window.addEventListener("beforeunload", returnToMain, { once: true });
      setIsActive(true);
    } catch (e) {
      console.error("PiP failed", e);
    }
  }, [returnToMain]);

  const enterCssPip = useCallback(() => {
    setIsCssMode(true);
    setIsActive(true);
  }, []);

  const enter = useCallback(() => {
    if (isSupported) enterDocPip();
    else enterCssPip();
  }, [isSupported, enterDocPip, enterCssPip]);

  const exit = useCallback(() => {
    if (pipWindowRef.current) {
      try { pipWindowRef.current.close(); } catch {}
      returnToMain();
    } else {
      setIsCssMode(false);
      setIsActive(false);
    }
  }, [returnToMain]);

  return { isActive, isCssMode, isSupported, enter, exit, containerRef, mainSlotRef };
}
