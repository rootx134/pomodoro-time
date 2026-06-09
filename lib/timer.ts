export type TimerMode = "pomodoro" | "shortBreak" | "longBreak";
export type TimerStatus = "idle" | "running" | "paused";

export const TIMER_CONFIGS: Record<TimerMode, number> = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export const MODE_LABELS: Record<TimerMode, string> = {
  pomodoro: "POMODORO",
  shortBreak: "NGHỈ NGẮN",
  longBreak: "NGHỈ DÀI",
};

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function getNextMode(
  mode: TimerMode,
  cyclePosition: number,
  longBreakInterval: number
): { mode: TimerMode; cyclePosition: number } {
  if (mode === "pomodoro") {
    const next = cyclePosition + 1;
    if (next >= longBreakInterval) {
      return { mode: "longBreak", cyclePosition: 0 };
    }
    return { mode: "shortBreak", cyclePosition: next };
  }
  return { mode: "pomodoro", cyclePosition };
}
