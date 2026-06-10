"use client";
import { useState } from "react";
import Image from "next/image";
import { VideoItem } from "@/hooks/useYouTubeQueue";
import { VolumeControl } from "./VolumeControl";
import { VideoSeekBar } from "./VideoSeekBar";
import { Icon } from "@/components/ui/Icon";

interface YouTubeQueueProps {
  videos: VideoItem[];
  currentIndex: number;
  shuffleMode: boolean;
  volume: number;
  muted: boolean;
  videoCurrent: number;
  videoDuration: number;
  onSeek: (s: number) => void;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
  onReorder: (from: number, to: number) => void;
  onPlay: (index: number) => void;
  onToggleShuffle: () => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
}

export function YouTubeQueue({
  videos, currentIndex, shuffleMode, volume, muted, videoCurrent, videoDuration,
  onSeek, onAdd, onRemove, onReorder, onPlay, onToggleShuffle, onVolumeChange, onToggleMute,
}: YouTubeQueueProps) {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const handleAdd = () => {
    if (!inputText.trim()) return;
    onAdd(inputText);
    setInputText("");
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="glass-btn fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full px-4 py-2.5 text-sm text-white"
        >
          <Icon name="music" size={16} />
          <span>Nhạc nền</span>
          {videos.length > 0 && (
            <span className="rounded-full bg-white/25 px-1.5 text-xs font-bold text-white">{videos.length}</span>
          )}
        </button>
      )}

      <div className={`fixed bottom-0 right-0 z-40 w-full max-w-md transition-transform duration-300 ${open ? "translate-y-0" : "translate-y-full pointer-events-none"}`}>
        <div className="glass-strong glass-sheen m-4 rounded-2xl overflow-hidden" style={{ background: "rgba(15,14,23,0.55)" }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <span className="font-semibold text-white text-sm">Nhạc nền YouTube</span>
            <div className="flex items-center gap-3">
              <VolumeControl volume={volume} muted={muted} onVolumeChange={onVolumeChange} onToggleMute={onToggleMute} />
              <button onClick={onToggleShuffle} title="Trộn bài" className={`transition-colors ${shuffleMode ? "text-white" : "text-white/40 hover:text-white/70"}`}>
                <Icon name="shuffle" size={16} />
              </button>
              <button onClick={() => setOpen(false)} className="text-white/50 hover:text-white transition-colors">
                <Icon name="close" size={16} />
              </button>
            </div>
          </div>

          {videos.length > 0 && (
            <div className="px-3 py-2.5 border-b border-white/10">
              <VideoSeekBar current={videoCurrent} duration={videoDuration} onSeek={onSeek} />
            </div>
          )}

          <div className="p-3 border-b border-white/10">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAdd(); }}
              placeholder={"Dán link YouTube vào đây (mỗi dòng 1 link)\nCtrl+Enter để thêm"}
              rows={3}
              className="w-full resize-none rounded-lg bg-white/5 px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-white/25"
            />
            <button onClick={handleAdd} className="glass-primary mt-2 w-full rounded-lg py-2 text-sm font-semibold">
              Thêm vào playlist
            </button>
          </div>

          <div className="max-h-52 overflow-y-auto">
            {videos.length === 0 ? (
              <p className="p-5 text-center text-sm text-white/30">Chưa có video nào</p>
            ) : (
              videos.map((v, i) => (
                <div
                  key={v.id}
                  draggable
                  onDragStart={() => setDragIndex(i)}
                  onDragOver={(e) => { e.preventDefault(); setOverIndex(i); }}
                  onDragEnd={() => { setDragIndex(null); setOverIndex(null); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null && dragIndex !== i) onReorder(dragIndex, i);
                    setDragIndex(null);
                    setOverIndex(null);
                  }}
                  onClick={() => onPlay(i)}
                  className={`flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors ${i === currentIndex ? "bg-white/10" : "hover:bg-white/5"} ${dragIndex === i ? "opacity-40" : ""} ${overIndex === i && dragIndex !== i ? "border-t-2 border-white/60" : "border-t-2 border-transparent"}`}
                >
                  <span className="shrink-0 text-white/25 cursor-grab active:cursor-grabbing" title="Kéo để sắp xếp">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>
                  </span>
                  <div className="relative w-16 h-10 shrink-0 rounded-md overflow-hidden bg-white/5">
                    <Image src={v.thumbnailUrl} alt={v.title} fill className="object-cover" unoptimized />
                    {i === currentIndex && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Icon name="play" size={12} className="text-white" />
                      </div>
                    )}
                  </div>
                  <span className={`flex-1 text-xs truncate ${v.status === "error" ? "text-red-400" : "text-white/80"}`}>
                    {v.status === "loading" ? "Đang tải..." : v.status === "error" ? `⚠ ${v.title}` : v.title}
                  </span>
                  <button onClick={(e) => { e.stopPropagation(); onRemove(v.id); }} className="text-white/30 hover:text-red-400 transition-colors shrink-0">
                    <Icon name="trash" size={14} />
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
