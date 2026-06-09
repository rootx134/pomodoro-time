"use client";
import { useRef, useEffect } from "react";
import { useDraggable } from "@/hooks/useDraggable";
import { CircleProgress } from "@/components/pomodoro/CircleProgress";
import { formatTime } from "@/lib/timer";

interface PipFloatingProps {
  remaining: number;
  totalSeconds: number;
  isRunning: boolean;
  onPlayPause: () => void;
  onExit: () => void;
  children: React.ReactNode; // youtube iframe slot
}

export function PipFloating({ remaining, totalSeconds, isRunning, onPlayPause, onExit, children }: PipFloatingProps) {
  const { ref, pos } = useDraggable(true);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && ref.current) {
      initialized.current = true;
    }
  }, [ref]);

  return (
    <div
      ref={ref}
      className="fixed z-50 rounded-xl overflow-hidden shadow-2xl border border-white/10"
      style={{
        width: 320, height: 180,
        right: pos.x === 0 ? 24 : undefined,
        bottom: pos.y === 0 ? 24 : undefined,
        left: pos.x !== 0 ? pos.x : undefined,
        top: pos.y !== 0 ? pos.y : undefined,
        cursor: "move",
      }}
    >
      {/* youtube bg */}
      <div className="absolute inset-0 bg-black">{children}</div>
      {/* overlay */}
      <div className="absolute inset-0 bg-black/30" />
      {/* timer */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <CircleProgress progress={remaining / totalSeconds} size={110} strokeWidth={2} />
        <span className="absolute text-white font-bold text-2xl tabular-nums">{formatTime(remaining)}</span>
      </div>
      {/* controls */}
      <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-3 pointer-events-auto">
        <button onClick={onPlayPause} className="w-7 h-7 flex items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-all">
          {isRunning
            ? <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
            : <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          }
        </button>
        <button onClick={onExit} className="w-7 h-7 flex items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-all" title="Đóng PiP">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
      </div>
    </div>
  );
}
