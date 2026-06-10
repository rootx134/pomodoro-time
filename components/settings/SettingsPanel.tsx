"use client";
import { useState } from "react";
import { TimerSettings } from "@/hooks/useTimer";
import { Icon } from "@/components/ui/Icon";
import { BACKGROUNDS } from "@/lib/backgrounds";

interface SettingsPanelProps {
  settings: TimerSettings;
  dimLevel: number;
  bgId: string;
  bgSource: "video" | "image";
  onSelectBg: (id: string) => void;
  onSelectBgSource: (s: "video" | "image") => void;
  onSave: (s: TimerSettings, dim: number) => void;
}

export function SettingsPanel({ settings, dimLevel, bgId, bgSource, onSelectBg, onSelectBgSource, onSave }: SettingsPanelProps) {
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
        className={`w-10 h-5 rounded-full transition-colors ${local[key] ? "bg-white/80" : "bg-white/20"}`}
      >
        <span className={`block w-4 h-4 rounded-full shadow transition-transform mx-0.5 ${local[key] ? "translate-x-5 bg-[#0f0e17]" : "translate-x-0 bg-white"}`} />
      </button>
    </div>
  );

  return (
    <>
      <button onClick={() => setOpen(true)} title="Cài đặt" className="glass-btn fixed top-5 right-5 z-30 w-9 h-9 flex items-center justify-center rounded-full text-white/75 hover:text-white">
        <Icon name="settings" size={17} strokeWidth={1.8} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-strong relative w-full max-w-sm rounded-2xl p-5 sm:p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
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
                    className="w-24"
                  />
                  <span className="text-xs text-white/40 w-8">{localDim}%</span>
                </div>
              </div>
              <div className="border-t border-white/10 pt-3" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/70">Hiển thị nền</span>
                <div className="flex gap-1 rounded-lg bg-white/10 p-0.5">
                  {(["video", "image"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => onSelectBgSource(s)}
                      className={`px-3 py-1 rounded-md text-xs transition-all ${bgSource === s ? "glass-active" : "text-white/60 hover:text-white"}`}
                    >
                      {s === "video" ? "Video" : "Hình ảnh"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-sm text-white/70">Hình ảnh nền <span className="text-white/35">(nền ảnh & cửa sổ PiP)</span></span>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {BACKGROUNDS.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => onSelectBg(b.id)}
                      title={b.name}
                      className={`h-12 rounded-lg bg-cover bg-center border-2 transition-all ${bgId === b.id ? "border-white scale-105" : "border-transparent hover:border-white/40"}`}
                      style={b.type === "image" ? { backgroundImage: `url(${b.thumb})` } : { backgroundImage: b.thumb }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-white/20 py-2 text-sm text-white/60 hover:text-white transition-colors">Hủy</button>
              <button onClick={() => { onSave(local, localDim); setOpen(false); }} className="glass-primary flex-1 rounded-lg py-2 text-sm font-semibold">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
