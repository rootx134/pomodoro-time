"use client";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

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
        className="glass-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-white/80"
      >
        <Icon name="stats" size={14} />
        <span>{todayCount > 0 ? `${"🍅".repeat(Math.min(todayCount, 5))}${todayCount > 5 ? `+${todayCount - 5}` : ""}` : "0"}</span>
      </button>
      {open && (
        <div className="glass-strong glass-sheen absolute top-11 left-0 z-50 w-56 rounded-2xl p-4 shadow-2xl">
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
