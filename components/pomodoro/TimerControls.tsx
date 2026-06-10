"use client";
import { TimerStatus } from "@/lib/timer";
import { Icon } from "@/components/ui/Icon";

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
      <button onClick={onReset} title="Reset (R)" className="glass-btn w-11 h-11 flex items-center justify-center rounded-full text-white">
        <Icon name="reset" size={19} />
      </button>

      <button
        onClick={onPlayPause}
        title={isRunning ? "Tạm dừng (Space)" : "Bắt đầu (Space)"}
        className="glass-strong w-16 h-16 flex items-center justify-center rounded-full text-white transition-all hover:scale-105 active:scale-95"
      >
        <Icon name={isRunning ? "pause" : "play"} size={26} />
      </button>

      <button onClick={onSkip} title="Bỏ qua (S)" className="glass-btn w-11 h-11 flex items-center justify-center rounded-full text-white">
        <Icon name="skip" size={19} />
      </button>
    </div>
  );
}
