"use client";

interface TimeAdjusterProps {
  onAdjust: (delta: number) => void;
}

const ADJUSTMENTS = [
  { label: "-5 mins", delta: -300 },
  { label: "-1 min", delta: -60 },
  { label: "+1 min", delta: 60 },
  { label: "+5 mins", delta: 300 },
];

export function TimeAdjuster({ onAdjust }: TimeAdjusterProps) {
  return (
    <div className="flex gap-2">
      {ADJUSTMENTS.map(({ label, delta }) => (
        <button
          key={label}
          onClick={() => onAdjust(delta)}
          className="px-3 py-1 rounded-full text-xs text-white/80 bg-white/10 hover:bg-white/20 transition-all border border-white/10 hover:border-white/30"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
