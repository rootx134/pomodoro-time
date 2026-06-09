"use client";
import { useState, useEffect, useCallback } from "react";

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // auto-hide cursor after 3s idle
  useEffect(() => {
    if (!isFullscreen) {
      document.body.style.cursor = "default";
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      document.body.style.cursor = "default";
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.fullscreenElement) document.body.style.cursor = "none";
      }, 3000);
    };
    document.addEventListener("mousemove", show);
    return () => {
      document.removeEventListener("mousemove", show);
      clearTimeout(timer);
      document.body.style.cursor = "default";
    };
  }, [isFullscreen]);

  const enter = useCallback(() => {
    document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  const exit = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    isFullscreen ? exit() : enter();
  }, [isFullscreen, enter, exit]);

  return { isFullscreen, enter, exit, toggle };
}
