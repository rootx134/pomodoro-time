"use client";

interface CircleProgressProps {
  progress: number; // 0 to 1
  strokeWidth?: number; // in viewBox units (100x100)
  className?: string;
  style?: React.CSSProperties;
}

export function CircleProgress({ progress, strokeWidth = 0.9, className = "", style }: CircleProgressProps) {
  const radius = 50 - strokeWidth * 1.5;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75; // 3/4 circle, gap centered at the bottom
  const arcLen = circumference * arcFraction;
  const clamped = Math.max(0, Math.min(1, progress));

  // arc starts at bottom-left (225° clockwise from top) and sweeps 270° clockwise
  const dotR = strokeWidth * 2.2;
  const thetaDeg = 225 + 270 * clamped;
  const theta = (thetaDeg * Math.PI) / 180;
  const dotX = 50 + radius * Math.sin(theta);
  const dotY = 50 - radius * Math.cos(theta);

  return (
    <svg viewBox="0 0 100 100" className={`w-full h-full ${className}`} style={style} aria-hidden="true">
      {/* rotate so the 270° arc is centered at the top, gap at the bottom */}
      <g transform="rotate(135 50 50)">
        {/* track — 3/4 circle */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${arcLen} ${circumference}`}
        />
        {/* progress along the 3/4 circle */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none" stroke="white" strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${arcLen * clamped} ${circumference}`}
          style={{ transition: "stroke-dasharray 0.6s linear" }}
        />
      </g>
      {clamped > 0 && <circle cx={dotX} cy={dotY} r={dotR} fill="white" />}
    </svg>
  );
}
