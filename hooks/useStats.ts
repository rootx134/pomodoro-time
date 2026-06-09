"use client";
import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";

interface DayStats {
  date: string;
  count: number;
  minutes: number;
}

export function useStats(pomodoroMinutes: number) {
  const [history, setHistory] = useLocalStorage<DayStats[]>("pomo_stats", []);

  const today = new Date().toISOString().slice(0, 10);

  const recordPomodoro = useCallback(() => {
    setHistory((prev) => {
      const idx = prev.findIndex((d) => d.date === today);
      if (idx >= 0) {
        return prev.map((d, i) =>
          i === idx ? { ...d, count: d.count + 1, minutes: d.minutes + pomodoroMinutes } : d
        );
      }
      return [...prev.slice(-29), { date: today, count: 1, minutes: pomodoroMinutes }];
    });
  }, [today, pomodoroMinutes, setHistory]);

  const todayStats = history.find((d) => d.date === today) ?? { date: today, count: 0, minutes: 0 };
  const weekStats = history.slice(-7).reduce((acc, d) => ({ count: acc.count + d.count, minutes: acc.minutes + d.minutes }), { count: 0, minutes: 0 });

  return { todayStats, weekStats, history, recordPomodoro };
}
