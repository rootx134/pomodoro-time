"use client";
import { useCallback } from "react";
import { TimerMode } from "@/lib/timer";

const MESSAGES: Record<TimerMode, { title: string; body: string }> = {
  pomodoro: { title: "Pomodoro xong! 🍅", body: "Hoàn thành rồi. Nghỉ ngơi chút nhé!" },
  shortBreak: { title: "Hết giờ nghỉ! ⚡", body: "Sẵn sàng tiếp tục chưa?" },
  longBreak: { title: "Hết giờ nghỉ dài! 💪", body: "Bắt đầu pomodoro mới thôi!" },
};

export function useNotification() {
  const requestPermission = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  }, []);

  const notify = useCallback((mode: TimerMode) => {
    if (typeof Notification === "undefined") return;
    if (Notification.permission !== "granted") return;
    if (document.visibilityState === "visible") return;
    const { title, body } = MESSAGES[mode];
    new Notification(title, { body, icon: "/icons/icon-192.png" });
  }, []);

  return { requestPermission, notify };
}
