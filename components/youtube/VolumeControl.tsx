"use client";
import { Icon } from "@/components/ui/Icon";

interface VolumeControlProps {
  volume: number;
  muted: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
}

export function VolumeControl({ volume, muted, onVolumeChange, onToggleMute }: VolumeControlProps) {
  const iconName = muted || volume === 0 ? "volume-mute" : volume < 50 ? "volume-low" : "volume-high";
  return (
    <div className="flex items-center gap-2">
      <button onClick={onToggleMute} title="Tắt/bật tiếng (M)" className="text-white/70 hover:text-white transition-colors">
        <Icon name={iconName} size={18} />
      </button>
      <input
        type="range"
        min={0}
        max={100}
        value={muted ? 0 : volume}
        onChange={(e) => onVolumeChange(Number(e.target.value))}
        className="w-20 cursor-pointer"
      />
      <span className="text-xs text-white/50 w-8 text-right">{muted ? 0 : volume}%</span>
    </div>
  );
}
