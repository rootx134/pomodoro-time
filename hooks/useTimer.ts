"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  TimerMode,
  TimerStatus,
  TIMER_CONFIGS,
  getNextMode,
} from "@/lib/timer";

export interface TimerSettings {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
}

export const DEFAULT_SETTINGS: TimerSettings = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
};

interface Snapshot {
  startedAt: number;
  startedWith: number;
  mode: TimerMode;
  sessionCount: number;
  cyclePosition: number;
}

const SNAPSHOT_KEY = "pomo_timer_snapshot";

export function useTimer(
  settings: TimerSettings,
  onComplete: (mode: TimerMode) => void
) {
  const [mode, setMode] = useState<TimerMode>("pomodoro");
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [remaining, setRemaining] = useState(settings.pomodoro);
  const [sessionCount, setSessionCount] = useState(0);
  const [cyclePosition, setCyclePosition] = useState(0);

  const snapshotRef = useRef<Snapshot | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const totalSeconds = settingsRef.current[
    mode === "pomodoro" ? "pomodoro" : mode === "shortBreak" ? "shortBreak" : "longBreak"
  ];

  // restore snapshot on mount
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SNAPSHOT_KEY);
      if (!raw) return;
      const snap: Snapshot = JSON.parse(raw);
      const elapsed = Math.floor((Date.now() - snap.startedAt) / 1000);
      const cfg = settingsRef.current;
      const total = snap.mode === "pomodoro" ? cfg.pomodoro : snap.mode === "shortBreak" ? cfg.shortBreak : cfg.longBreak;
      const left = Math.max(0, snap.startedWith - elapsed);
      setMode(snap.mode);
      setSessionCount(snap.sessionCount);
      setCyclePosition(snap.cyclePosition);
      setRemaining(left);
      if (left > 0) {
        snapshotRef.current = { ...snap, startedAt: Date.now(), startedWith: left };
        setStatus("running");
      } else {
        sessionStorage.removeItem(SNAPSHOT_KEY);
      }
      void total;
    } catch {}
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // drift-free tick
  useEffect(() => {
    if (status !== "running") {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      if (!snapshotRef.current) return;
      const elapsed = Math.floor((Date.now() - snapshotRef.current.startedAt) / 1000);
      const left = Math.max(0, snapshotRef.current.startedWith - elapsed);
      setRemaining(left);
      if (left === 0) handleComplete();
    }, 500);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleComplete = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    sessionStorage.removeItem(SNAPSHOT_KEY);
    setStatus("idle");

    setMode((currentMode) => {
      setSessionCount((sc) => {
        setCyclePosition((cp) => {
          const newSc = currentMode === "pomodoro" ? sc + 1 : sc;
          const { mode: nextMode, cyclePosition: nextCp } = getNextMode(
            currentMode,
            cp,
            settingsRef.current.longBreakInterval
          );
          const cfg = settingsRef.current;
          const nextTotal = nextMode === "pomodoro" ? cfg.pomodoro : nextMode === "shortBreak" ? cfg.shortBreak : cfg.longBreak;
          setRemaining(nextTotal);
          onComplete(currentMode);

          // auto-start
          const shouldAuto =
            (nextMode === "pomodoro" && cfg.autoStartPomodoros) ||
            (nextMode !== "pomodoro" && cfg.autoStartBreaks);
          if (shouldAuto) {
            setTimeout(() => startWithMode(nextMode, newSc, nextCp), 300);
          }

          setCyclePosition(nextCp);
          return newSc;
        });
        return sc;
      });
      return currentMode;
    });
  }, [onComplete]); // eslint-disable-line react-hooks/exhaustive-deps

  function startWithMode(m: TimerMode, sc: number, cp: number) {
    const cfg = settingsRef.current;
    const total = m === "pomodoro" ? cfg.pomodoro : m === "shortBreak" ? cfg.shortBreak : cfg.longBreak;
    const snap: Snapshot = { startedAt: Date.now(), startedWith: total, mode: m, sessionCount: sc, cyclePosition: cp };
    snapshotRef.current = snap;
    sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap));
    setMode(m);
    setRemaining(total);
    setStatus("running");
  }

  const start = useCallback(() => {
    setMode((m) => {
      setSessionCount((sc) => {
        setCyclePosition((cp) => {
          setRemaining((r) => {
            const snap: Snapshot = { startedAt: Date.now(), startedWith: r, mode: m, sessionCount: sc, cyclePosition: cp };
            snapshotRef.current = snap;
            sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap));
            return r;
          });
          return cp;
        });
        return sc;
      });
      return m;
    });
    setStatus("running");
  }, []);

  const pause = useCallback(() => {
    setStatus("paused");
    sessionStorage.removeItem(SNAPSHOT_KEY);
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    sessionStorage.removeItem(SNAPSHOT_KEY);
    setMode((m) => {
      const cfg = settingsRef.current;
      const total = m === "pomodoro" ? cfg.pomodoro : m === "shortBreak" ? cfg.shortBreak : cfg.longBreak;
      setRemaining(total);
      return m;
    });
  }, []);

  const skip = useCallback(() => {
    setStatus("idle");
    sessionStorage.removeItem(SNAPSHOT_KEY);
    setMode((m) => {
      setCyclePosition((cp) => {
        setSessionCount((sc) => {
          const newSc = m === "pomodoro" ? sc + 1 : sc;
          const { mode: nextMode, cyclePosition: nextCp } = getNextMode(m, cp, settingsRef.current.longBreakInterval);
          const cfg = settingsRef.current;
          const nextTotal = nextMode === "pomodoro" ? cfg.pomodoro : nextMode === "shortBreak" ? cfg.shortBreak : cfg.longBreak;
          setRemaining(nextTotal);
          setCyclePosition(nextCp);
          setMode(nextMode);
          return newSc;
        });
        return cp;
      });
      return m;
    });
  }, []);

  const adjustTime = useCallback((delta: number) => {
    setRemaining((r) => {
      const next = Math.max(60, Math.min(99 * 60, r + delta));
      if (snapshotRef.current) {
        snapshotRef.current = { ...snapshotRef.current, startedAt: Date.now(), startedWith: next };
      }
      return next;
    });
  }, []);

  const switchMode = useCallback((m: TimerMode) => {
    setStatus("idle");
    sessionStorage.removeItem(SNAPSHOT_KEY);
    const cfg = settingsRef.current;
    const total = m === "pomodoro" ? cfg.pomodoro : m === "shortBreak" ? cfg.shortBreak : cfg.longBreak;
    setMode(m);
    setRemaining(total);
  }, []);

  return {
    mode,
    status,
    remaining,
    totalSeconds,
    sessionCount,
    start,
    pause,
    reset,
    skip,
    adjustTime,
    switchMode,
  };
}
