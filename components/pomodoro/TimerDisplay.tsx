"use client";
import { useEffect, useState } from "react";
import { formatTime } from "@/lib/timer";

interface TimerDisplayProps {
  remaining: number;
  isRunning: boolean;
  isClockMode: boolean;
}

export function TimerDisplay({ remaining, isRunning, isClockMode }: TimerDisplayProps) {
  const [clockTime, setClockTime] = useState("");
  const [colonVisible, setColonVisible] = useState(true);

  useEffect(() => {
    if (!isClockMode) return;
    const tick = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");
      setClockTime(`${h}:${m}`);
      setColonVisible((v) => !v);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isClockMode]);

  // blink colon when running
  useEffect(() => {
    if (isClockMode || !isRunning) { setColonVisible(true); return; }
    const id = setInterval(() => setColonVisible((v) => !v), 1000);
    return () => clearInterval(id);
  }, [isRunning, isClockMode]);

  if (isClockMode) {
    const [h, m] = clockTime.split(":");
    return (
      <div className="flex items-center select-none">
        <span className="font-bold tabular-nums" style={{ fontSize: "clamp(2.8rem,9vw,5.5rem)", lineHeight: 1 }}>{h}</span>
        <span className="font-bold mx-1 transition-opacity duration-100" style={{ fontSize: "clamp(2.8rem,9vw,5.5rem)", lineHeight: 1, opacity: colonVisible ? 1 : 0 }}>:</span>
        <span className="font-bold tabular-nums" style={{ fontSize: "clamp(2.8rem,9vw,5.5rem)", lineHeight: 1 }}>{m}</span>
      </div>
    );
  }

  const formatted = formatTime(remaining);
  const [mins, secs] = formatted.split(":");
  return (
    <div className="flex items-center select-none">
      <span className="font-bold tabular-nums" style={{ fontSize: "clamp(2.8rem,9vw,5.5rem)", lineHeight: 1 }}>{mins}</span>
      <span className="font-bold mx-1 transition-opacity duration-100" style={{ fontSize: "clamp(2.8rem,9vw,5.5rem)", lineHeight: 1, opacity: colonVisible ? 1 : 0 }}>:</span>
      <span className="font-bold tabular-nums" style={{ fontSize: "clamp(2.8rem,9vw,5.5rem)", lineHeight: 1 }}>{secs}</span>
    </div>
  );
}
