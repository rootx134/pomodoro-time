"use client";
import { TimerStatus } from "@/lib/timer";

interface TimerControlsProps {
  status: TimerStatus;
  onReset: () => void;
  onPlayPause: () => void;
  onSkip: () => void;
}

export function TimerControls({ status, onReset, onPlayPause, onSkip }: TimerControlsProps) {
  const isRunning = status === "running";

  return (
    <div className="flex items-center gap-5">
      {/* Reset */}
      <button onClick={onReset} title="Reset (R)" className="w-11 h-11 flex items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-all hover:scale-110 active:scale-95">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      </button>

      {/* Play / Pause */}
      <button onClick={onPlayPause} title={isRunning ? "Tạm dừng (Space)" : "Bắt đầu (Space)"}
        className="w-14 h-14 flex items-center justify-center rounded-full border-2 border-white/40 bg-white/15 text-white hover:bg-white/25 transition-all hover:scale-110 active:scale-95">
        {isRunning ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      {/* Skip */}
      <button onClick={onSkip} title="Bỏ qua (S)" className="w-11 h-11 flex items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-all hover:scale-110 active:scale-95">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 6l10 6-10 6V6z" />
          <rect x="18" y="6" width="2" height="12" rx="1" />
        </svg>
      </button>
    </div>
  );
}
