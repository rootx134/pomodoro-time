"use client";
import { useState } from "react";

interface StatsPopoverProps {
  todayCount: number;
  todayMinutes: number;
  weekCount: number;
  weekMinutes: number;
}

export function StatsPopover({ todayCount, todayMinutes, weekCount, weekMinutes }: StatsPopoverProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        title="Thống kê"
        className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white/70 hover:bg-white/20 transition-all backdrop-blur-sm"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z" />
        </svg>
        <span>{"🍅".repeat(Math.min(todayCount, 5))}{todayCount > 5 ? `+${todayCount - 5}` : ""}</span>
        {todayCount === 0 && <span>0</span>}
      </button>
      {open && (
        <div className="absolute top-10 right-0 z-50 w-56 rounded-xl border border-white/10 bg-black/80 p-4 backdrop-blur-xl shadow-2xl">
          <p className="mb-3 text-xs font-semibold text-white/50 uppercase tracking-wide">Thống kê</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-white">
              <span>Hôm nay</span>
              <span className="font-semibold">{todayCount} 🍅 · {todayMinutes}p</span>
            </div>
            <div className="flex justify-between text-sm text-white/70">
              <span>Tuần này</span>
              <span>{weekCount} 🍅 · {weekMinutes}p</span>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="mt-3 w-full text-xs text-white/30 hover:text-white/60 transition-colors">Đóng</button>
        </div>
      )}
    </div>
  );
}
