"use client";
import { Icon } from "@/components/ui/Icon";

export type DisplayMode = "pomodoro" | "clock";

interface ModeToggleProps {
  mode: DisplayMode;
  onChange: (m: DisplayMode) => void;
  onPip: () => void;
  onFullscreen: () => void;
  isPipActive: boolean;
  isFullscreen: boolean;
}

export function ModeToggle({ mode, onChange, onPip, onFullscreen, isPipActive, isFullscreen }: ModeToggleProps) {
  return (
    <div className="glass glass-sheen flex items-center gap-1 rounded-full p-1">
      {(["pomodoro", "clock"] as const).map((value) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
            mode === value
              ? "glass-active"
              : "text-white/75 hover:text-white hover:bg-white/10"
          }`}
        >
          {value === "pomodoro" ? "Pomodoro" : "Time"}
        </button>
      ))}
      <div className="w-px h-5 bg-white/15 mx-1" />
      <button
        onClick={onPip}
        title={isPipActive ? "Đóng PiP (P)" : "Picture-in-Picture (P)"}
        className={`w-8 h-8 flex items-center justify-center rounded-full transition-all hover:bg-white/12 ${isPipActive ? "text-white bg-white/15" : "text-white/70 hover:text-white"}`}
      >
        <Icon name="pip" size={19} strokeWidth={1.8} />
      </button>
      <button
        onClick={onFullscreen}
        title={isFullscreen ? "Thoát toàn màn hình (F)" : "Toàn màn hình (F)"}
        className={`w-8 h-8 flex items-center justify-center rounded-full transition-all hover:bg-white/12 ${isFullscreen ? "text-white bg-white/15" : "text-white/70 hover:text-white"}`}
      >
        <Icon name={isFullscreen ? "fullscreen-exit" : "fullscreen"} size={17} strokeWidth={1.8} />
      </button>
    </div>
  );
}
