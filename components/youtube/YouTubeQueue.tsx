"use client";
import { useState } from "react";
import Image from "next/image";
import { VideoItem } from "@/hooks/useYouTubeQueue";
import { VolumeControl } from "./VolumeControl";

interface YouTubeQueueProps {
  videos: VideoItem[];
  currentIndex: number;
  shuffleMode: boolean;
  volume: number;
  muted: boolean;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
  onPlay: (index: number) => void;
  onToggleShuffle: () => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
}

export function YouTubeQueue({
  videos, currentIndex, shuffleMode, volume, muted,
  onAdd, onRemove, onPlay, onToggleShuffle, onVolumeChange, onToggleMute,
}: YouTubeQueueProps) {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState("");

  const handleAdd = () => {
    if (!inputText.trim()) return;
    onAdd(inputText);
    setInputText("");
  };

  return (
    <>
      {/* toggle button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-4 py-2 text-sm text-white backdrop-blur-md hover:bg-black/80 transition-all"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z" />
        </svg>
        <span>Nhạc nền</span>
        {videos.length > 0 && (
          <span className="rounded-full bg-[#c8e06b] px-1.5 text-xs font-bold text-black">{videos.length}</span>
        )}
      </button>

      {/* panel */}
      <div
        className={`fixed bottom-0 right-0 z-40 w-full max-w-md transition-transform duration-300 ${open ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="m-4 rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl overflow-hidden">
          {/* header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <span className="font-semibold text-white text-sm">Nhạc nền YouTube</span>
            <div className="flex items-center gap-3">
              <VolumeControl volume={volume} muted={muted} onVolumeChange={onVolumeChange} onToggleMute={onToggleMute} />
              <button
                onClick={onToggleShuffle}
                title="Shuffle"
                className={`transition-colors ${shuffleMode ? "text-[#c8e06b]" : "text-white/40 hover:text-white/70"}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
                </svg>
              </button>
              <button onClick={() => setOpen(false)} className="text-white/50 hover:text-white transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                </svg>
              </button>
            </div>
          </div>

          {/* input */}
          <div className="p-3 border-b border-white/10">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAdd(); }}
              placeholder={"Dán link YouTube vào đây (mỗi dòng 1 link)\nCtrl+Enter để thêm"}
              rows={3}
              className="w-full resize-none rounded-lg bg-white/5 px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-white/20"
            />
            <button
              onClick={handleAdd}
              className="mt-2 w-full rounded-lg bg-[#c8e06b] py-1.5 text-sm font-semibold text-black hover:bg-[#d4ea80] transition-colors"
            >
              Thêm vào playlist
            </button>
          </div>

          {/* list */}
          <div className="max-h-52 overflow-y-auto">
            {videos.length === 0 ? (
              <p className="p-4 text-center text-sm text-white/30">Chưa có video nào</p>
            ) : (
              videos.map((v, i) => (
                <div
                  key={v.id}
                  onClick={() => onPlay(i)}
                  className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors ${i === currentIndex ? "bg-white/10" : "hover:bg-white/5"}`}
                >
                  <div className="relative w-16 h-10 shrink-0 rounded overflow-hidden bg-white/5">
                    <Image src={v.thumbnailUrl} alt={v.title} fill className="object-cover" unoptimized />
                    {i === currentIndex && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg>
                      </div>
                    )}
                  </div>
                  <span className={`flex-1 text-xs truncate ${v.status === "error" ? "text-red-400" : "text-white/80"}`}>
                    {v.status === "loading" ? "Đang tải..." : v.status === "error" ? `⚠ ${v.title}` : v.title}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemove(v.id); }}
                    className="text-white/30 hover:text-red-400 transition-colors shrink-0"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
