"use client";
import { CircleProgress } from "@/components/pomodoro/CircleProgress";
import { formatTime } from "@/lib/timer";
import { Icon } from "@/components/ui/Icon";

interface PipOverlayProps {
  remaining: number;
  totalSeconds: number;
  isRunning: boolean;
  onPlayPause: () => void;
  onExit: () => void;
}

export function PipOverlay({ remaining, totalSeconds, isRunning, onPlayPause, onExit }: PipOverlayProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
      <div className="relative flex items-center justify-center" style={{ width: 108, height: 108 }}>
        <CircleProgress progress={remaining / totalSeconds} strokeWidth={2.5} className="absolute inset-0" />
        <span className="font-bold text-white text-2xl tabular-nums drop-shadow-lg">
          {formatTime(remaining)}
        </span>
      </div>
      <div className="absolute bottom-2.5 flex gap-2.5 pointer-events-auto">
        <button onClick={onPlayPause} className="glass-btn w-8 h-8 flex items-center justify-center rounded-full text-white">
          <Icon name={isRunning ? "pause" : "play"} size={14} />
        </button>
        <button onClick={onExit} title="Đóng PiP" className="glass-btn w-8 h-8 flex items-center justify-center rounded-full text-white">
          <Icon name="close" size={14} />
        </button>
      </div>
    </div>
  );
}
