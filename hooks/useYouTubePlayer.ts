"use client";
import { useEffect, useRef, useState, useCallback } from "react";

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: () => void;
  }
}

let apiLoaded = false;
let apiLoading = false;
const readyCallbacks: Array<() => void> = [];

function loadYouTubeAPI(cb: () => void) {
  if (apiLoaded) { cb(); return; }
  readyCallbacks.push(cb);
  if (apiLoading) return;
  apiLoading = true;
  window.onYouTubeIframeAPIReady = () => {
    apiLoaded = true;
    readyCallbacks.forEach((fn) => fn());
    readyCallbacks.length = 0;
  };
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

export interface YouTubePlayerControls {
  play: () => void;
  pause: () => void;
  setVolume: (v: number) => void;
  mute: () => void;
  unmute: () => void;
  loadVideo: (id: string) => void;
  seekTo: (s: number) => void;
  getPlayerElement: () => HTMLElement | null;
}

interface UseYouTubePlayerOptions {
  onEnded?: () => void;
  onError?: () => void;
  onReady?: () => void;
}

export function useYouTubePlayer(
  containerRef: React.RefObject<HTMLDivElement | null>,
  videoId: string | null,
  opts: UseYouTubePlayerOptions = {}
) {
  const playerRef = useRef<YT.Player | null>(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolumeState] = useState(80);
  const currentVideoIdRef = useRef(videoId);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  useEffect(() => {
    if (!containerRef.current || !videoId) return;

    const init = () => {
      if (!containerRef.current) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          fs: 0,
          playsinline: 1,
          disablekb: 1,
        } as YT.PlayerVars,
        events: {
          onReady: () => {
            setReady(true);
            playerRef.current?.setVolume(volume);
            optsRef.current.onReady?.();
          },
          onStateChange: (e: YT.OnStateChangeEvent) => {
            if (e.data === window.YT.PlayerState.ENDED) {
              optsRef.current.onEnded?.();
            }
          },
          onError: () => {
            optsRef.current.onError?.();
          },
        },
      });
    };

    loadYouTubeAPI(init);
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
      setReady(false);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // load new video when videoId changes
  useEffect(() => {
    if (!ready || !videoId || videoId === currentVideoIdRef.current) return;
    currentVideoIdRef.current = videoId;
    playerRef.current?.loadVideoById(videoId);
  }, [videoId, ready]);

  const controls: YouTubePlayerControls = {
    play: useCallback(() => playerRef.current?.playVideo(), []),
    pause: useCallback(() => playerRef.current?.pauseVideo(), []),
    mute: useCallback(() => { playerRef.current?.mute(); setMuted(true); }, []),
    unmute: useCallback(() => { playerRef.current?.unMute(); setMuted(false); }, []),
    setVolume: useCallback((v: number) => {
      playerRef.current?.setVolume(v);
      if (v > 0) { playerRef.current?.unMute(); setMuted(false); }
      setVolumeState(v);
    }, []),
    loadVideo: useCallback((id: string) => {
      currentVideoIdRef.current = id;
      playerRef.current?.loadVideoById(id);
    }, []),
    seekTo: useCallback((s: number) => playerRef.current?.seekTo(s, true), []),
    getPlayerElement: useCallback(() => {
      return playerRef.current?.getIframe() ?? null;
    }, []),
  };

  return { ready, muted, volume, controls };
}
