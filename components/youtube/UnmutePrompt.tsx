"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

interface UnmutePromptProps {
  show: boolean;
  onUnmute: () => void;
}

export function UnmutePrompt({ show, onUnmute }: UnmutePromptProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) setVisible(true);
  }, [show]);

  if (!visible) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <button
        onClick={() => { onUnmute(); setVisible(false); }}
        className="glass glass-sheen flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white hover:scale-[1.03] transition-transform"
      >
        <Icon name="volume-mute" size={16} />
        <span>Nhấn để bật âm thanh</span>
      </button>
    </div>
  );
}
