"use client";

interface VideoSeekBarProps {
  current: number;
  duration: number;
  onSeek: (seconds: number) => void;
}

function fmt(s: number): string {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function VideoSeekBar({ current, duration, onSeek }: VideoSeekBarProps) {
  const max = duration > 0 ? duration : 0;
  return (
    <div className="flex items-center gap-2 px-1">
      <span className="text-[0.65rem] text-white/50 tabular-nums w-9 text-right">{fmt(current)}</span>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={Math.min(current, max)}
        disabled={max === 0}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="flex-1 cursor-pointer disabled:opacity-40"
      />
      <span className="text-[0.65rem] text-white/50 tabular-nums w-9">{fmt(duration)}</span>
    </div>
  );
}
