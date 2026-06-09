"use client";
import { useState } from "react";
import { TimerSettings } from "@/hooks/useTimer";

interface SettingsPanelProps {
  settings: TimerSettings;
  dimLevel: number;
  onSave: (s: TimerSettings, dim: number) => void;
}

export function SettingsPanel({ settings, dimLevel, onSave }: SettingsPanelProps) {
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState(settings);
  const [localDim, setLocalDim] = useState(dimLevel);

  const num = (key: keyof TimerSettings, label: string, unit = "phút") => (
    <div key={key} className="flex items-center justify-between">
      <span className="text-sm text-white/70">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="number" min={1} max={99}
          value={Math.round((local[key] as number) / 60)}
          onChange={(e) => setLocal((s) => ({ ...s, [key]: Number(e.target.value) * 60 }))}
          className="w-16 rounded bg-white/10 px-2 py-1 text-center text-sm text-white outline-none focus:ring-1 focus:ring-white/30"
        />
        <span className="text-xs text-white/40">{unit}</span>
      </div>
    </div>
  );

  const toggle = (key: keyof TimerSettings, label: string) => (
    <div key={key} className="flex items-center justify-between">
      <span className="text-sm text-white/70">{label}</span>
      <button
        onClick={() => setLocal((s) => ({ ...s, [key]: !s[key] }))}
        className={`w-10 h-5 rounded-full transition-colors ${local[key] ? "bg-[#c8e06b]" : "bg-white/20"}`}
      >
        <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform mx-0.5 ${local[key] ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );

  return (
    <>
      <button onClick={() => setOpen(true)} title="Cài đặt" className="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white transition-colors">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#0f0e17]/95 p-6 shadow-2xl backdrop-blur-xl">
            <h2 className="mb-5 text-base font-semibold text-white">Cài đặt</h2>
            <div className="space-y-4">
              {num("pomodoro", "Pomodoro")}
              {num("shortBreak", "Nghỉ ngắn")}
              {num("longBreak", "Nghỉ dài")}
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/70">Nghỉ dài sau</span>
                <div className="flex items-center gap-2">
                  <input type="number" min={1} max={10} value={local.longBreakInterval}
                    onChange={(e) => setLocal((s) => ({ ...s, longBreakInterval: Number(e.target.value) }))}
                    className="w-16 rounded bg-white/10 px-2 py-1 text-center text-sm text-white outline-none focus:ring-1 focus:ring-white/30"
                  />
                  <span className="text-xs text-white/40">pomodoro</span>
                </div>
              </div>
              <div className="border-t border-white/10 pt-3" />
              {toggle("autoStartBreaks", "Tự động bắt đầu nghỉ")}
              {toggle("autoStartPomodoros", "Tự động bắt đầu pomodoro")}
              <div className="border-t border-white/10 pt-3" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/70">Độ tối background</span>
                <div className="flex items-center gap-2">
                  <input type="range" min={0} max={80} value={localDim}
                    onChange={(e) => setLocalDim(Number(e.target.value))}
                    className="w-24 accent-[#c8e06b]"
                  />
                  <span className="text-xs text-white/40 w-8">{localDim}%</span>
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-white/20 py-2 text-sm text-white/60 hover:text-white transition-colors">Hủy</button>
              <button onClick={() => { onSave(local, localDim); setOpen(false); }} className="flex-1 rounded-lg bg-[#c8e06b] py-2 text-sm font-semibold text-black hover:bg-[#d4ea80] transition-colors">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
