"use client";

interface SessionDotsProps {
  count: number;
  interval: number;
}

export function SessionDots({ count, interval }: SessionDotsProps) {
  const total = interval;
  const filled = count % total;
  return (
    <div className="flex gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`w-2 h-2 rounded-full transition-all ${i < filled ? "bg-[#c8e06b]" : "bg-white/20"}`}
        />
      ))}
    </div>
  );
}
