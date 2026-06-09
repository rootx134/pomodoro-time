"use client";
import { forwardRef } from "react";

interface YouTubeBackgroundProps {
  dimLevel: number; // 0-100
  isPipActive: boolean;
  children: React.ReactNode; // YouTubePlayer div
}

export const YouTubeBackground = forwardRef<HTMLDivElement, YouTubeBackgroundProps>(
  ({ dimLevel, isPipActive, children }, ref) => {
    return (
      <div ref={ref} className="fixed inset-0 -z-10 overflow-hidden bg-[#0f0e17]">
        {isPipActive ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white/40">
              <svg className="mx-auto mb-3 w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <rect x="12" y="11" width="9" height="7" rx="1" fill="currentColor" opacity="0.4" />
              </svg>
              <p className="text-sm">Đang phát trong cửa sổ nổi</p>
            </div>
          </div>
        ) : (
          <div
            className="absolute"
            style={{
              width: "177.78vh",
              height: "56.25vw",
              minWidth: "100%",
              minHeight: "100%",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
            }}
          >
            {children}
          </div>
        )}
        {/* dim overlay */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ background: `rgba(0,0,0,${dimLevel / 100})` }}
        />
      </div>
    );
  }
);
YouTubeBackground.displayName = "YouTubeBackground";
