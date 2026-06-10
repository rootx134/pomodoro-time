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
    <div className="flex gap-1.5 sm:gap-2">
      {ADJUSTMENTS.map(({ label, delta }) => (
        <button
          key={label}
          onClick={() => onAdjust(delta)}
          className="glass-btn px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[0.7rem] sm:text-xs font-medium text-white/85 hover:text-white whitespace-nowrap"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
