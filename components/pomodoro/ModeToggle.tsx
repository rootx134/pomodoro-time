"use client";

export type DisplayMode = "pomodoro" | "clock";

interface ModeToggleProps {
  mode: DisplayMode;
  onChange: (m: DisplayMode) => void;
  onPip: () => void;
  onFullscreen: () => void;
  isPipActive: boolean;
  isFullscreen: boolean;
  isPipSupported: boolean;
}

export function ModeToggle({ mode, onChange, onPip, onFullscreen, isPipActive, isFullscreen, isPipSupported }: ModeToggleProps) {
  const btn = (label: string, value: DisplayMode) => (
    <button
      key={value}
      onClick={() => onChange(value)}
      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
        mode === value
          ? "bg-[#c8e06b] text-black shadow"
          : "bg-white/10 text-white/80 hover:bg-white/20"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex items-center gap-2">
      {btn("Pomodoro", "pomodoro")}
      {btn("Time", "clock")}
      <div className="w-px h-5 bg-white/20 mx-1" />
      {isPipSupported && (
        <button
          onClick={onPip}
          title={isPipActive ? "Đóng PiP (P)" : "Picture-in-Picture (P)"}
          className={`w-8 h-8 flex items-center justify-center rounded transition-all hover:bg-white/20 ${isPipActive ? "text-[#c8e06b]" : "text-white/70"}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <rect x="12" y="11" width="9" height="7" rx="1" fill="currentColor" stroke="none" opacity="0.6" />
          </svg>
        </button>
      )}
      <button
        onClick={onFullscreen}
        title={isFullscreen ? "Thoát toàn màn hình (F)" : "Toàn màn hình (F)"}
        className="w-8 h-8 flex items-center justify-center rounded transition-all hover:bg-white/20 text-white/70 hover:text-white"
      >
        {isFullscreen ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
          </svg>
        )}
      </button>
    </div>
  );
}
