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
}

interface UseYouTubePlayerOptions {
  onEnded?: () => void;
  onError?: () => void;
  onReady?: () => void;
}

/**
 * Creates an imperative "host" div that holds the YouTube iframe.
 * The host is a plain DOM node (not React-rendered) so it can be freely
 * moved between the page background, a floating box, and a PiP window
 * via appendChild without React fighting over its placement.
 */
export function useYouTubePlayer(
  videoId: string | null,
  mainSlotRef: React.MutableRefObject<HTMLElement | null>,
  opts: UseYouTubePlayerOptions = {}
) {
  const playerRef = useRef<YT.Player | null>(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolumeState] = useState(80);
  const [videoProgress, setVideoProgress] = useState({ current: 0, duration: 0 });
  const currentVideoIdRef = useRef(videoId);
  const initializedRef = useRef(false);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  // stable host node, created once on the client
  const [host] = useState<HTMLDivElement | null>(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElement("div");
    el.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
    return el;
  });
  const hostRef = useRef<HTMLElement | null>(host);
  hostRef.current = host;

  useEffect(() => {
    if (initializedRef.current || !host || !videoId || !mainSlotRef.current) return;
    initializedRef.current = true;
    currentVideoIdRef.current = videoId;

    // park host in the background slot first so YT can mount into the document
    if (!host.parentElement) mainSlotRef.current.appendChild(host);
    const inner = document.createElement("div");
    host.appendChild(inner);

    loadYouTubeAPI(() => {
      playerRef.current = new window.YT.Player(inner, {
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
            if (e.data === window.YT.PlayerState.ENDED) optsRef.current.onEnded?.();
          },
          onError: () => optsRef.current.onError?.(),
        },
      });
    });
  }, [videoId, host, mainSlotRef]); // eslint-disable-line react-hooks/exhaustive-deps

  // load new video when id changes
  useEffect(() => {
    if (!ready || !videoId || videoId === currentVideoIdRef.current) return;
    currentVideoIdRef.current = videoId;
    playerRef.current?.loadVideoById(videoId);
  }, [videoId, ready]);

  // poll playback position for the seek bar
  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => {
      const p = playerRef.current;
      if (!p?.getDuration) return;
      setVideoProgress({ current: p.getCurrentTime() || 0, duration: p.getDuration() || 0 });
    }, 500);
    return () => clearInterval(id);
  }, [ready]);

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
  };

  return { ready, muted, volume, videoProgress, controls, hostRef };
}
