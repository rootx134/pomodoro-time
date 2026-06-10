"use client";
import { useState, useCallback } from "react";
import { extractVideoId, fetchOEmbed, getThumbnailUrl } from "@/lib/youtube";
import { useLocalStorage } from "./useLocalStorage";

export interface VideoItem {
  id: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  status: "ok" | "error" | "loading";
}

export function useYouTubeQueue() {
  const [videos, setVideos] = useLocalStorage<VideoItem[]>("pomo_queue", []);
  const [currentIndex, setCurrentIndex] = useLocalStorage<number>("pomo_queue_index", 0);
  const [shuffleMode, setShuffleMode] = useLocalStorage<boolean>("pomo_shuffle", false);
  const [shuffledOrder, setShuffledOrder] = useState<number[]>([]);

  const currentVideo = videos.length > 0 ? videos[Math.min(currentIndex, videos.length - 1)] : null;

  function buildShuffledOrder(length: number): number[] {
    const arr = Array.from({ length }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const addVideos = useCallback(async (rawText: string) => {
    const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);
    const toAdd: VideoItem[] = [];

    for (const url of lines) {
      const id = extractVideoId(url);
      if (!id) continue;
      if (videos.some((v) => v.id === id)) continue;
      toAdd.push({ id, url, title: "Đang tải...", thumbnailUrl: getThumbnailUrl(id), status: "loading" });
    }

    if (toAdd.length === 0) return;
    setVideos((prev) => [...prev, ...toAdd]);

    // fetch titles
    for (const item of toAdd) {
      const result = await fetchOEmbed(item.id);
      setVideos((prev) =>
        prev.map((v) =>
          v.id === item.id
            ? { ...v, title: result.title, status: result.embeddable ? "ok" : "error" }
            : v
        )
      );
    }
  }, [videos, setVideos]);

  const reorder = useCallback((from: number, to: number) => {
    if (from === to) return;
    setVideos((prev) => {
      if (from < 0 || from >= prev.length || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setCurrentIndex((ci) => {
      if (ci === from) return to;
      if (from < ci && to >= ci) return ci - 1;
      if (from > ci && to <= ci) return ci + 1;
      return ci;
    });
  }, [setVideos, setCurrentIndex]);

  const removeVideo = useCallback((id: string) => {
    setVideos((prev) => {
      const next = prev.filter((v) => v.id !== id);
      return next;
    });
  }, [setVideos]);

  const playNext = useCallback(() => {
    if (videos.length === 0) return null;
    if (shuffleMode) {
      let order = shuffledOrder;
      if (order.length !== videos.length) {
        order = buildShuffledOrder(videos.length);
        setShuffledOrder(order);
      }
      const currentPos = order.indexOf(currentIndex);
      const nextPos = (currentPos + 1) % order.length;
      const nextIdx = order[nextPos];
      setCurrentIndex(nextIdx);
      return videos[nextIdx] ?? null;
    }
    const nextIdx = (currentIndex + 1) % videos.length;
    setCurrentIndex(nextIdx);
    return videos[nextIdx] ?? null;
  }, [videos, currentIndex, shuffleMode, shuffledOrder, setCurrentIndex]);

  const playAt = useCallback((index: number) => {
    setCurrentIndex(index);
  }, [setCurrentIndex]);

  const toggleShuffle = useCallback(() => {
    setShuffleMode((s) => {
      if (!s) setShuffledOrder(buildShuffledOrder(videos.length));
      return !s;
    });
  }, [videos.length, setShuffleMode]);

  return {
    videos,
    currentIndex,
    currentVideo,
    shuffleMode,
    addVideos,
    removeVideo,
    reorder,
    playNext,
    playAt,
    toggleShuffle,
  };
}
