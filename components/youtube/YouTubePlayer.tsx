"use client";
import { forwardRef } from "react";

export const YouTubePlayer = forwardRef<HTMLDivElement>((_, ref) => {
  return (
    <div
      ref={ref}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
});
YouTubePlayer.displayName = "YouTubePlayer";
