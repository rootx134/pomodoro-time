"use client";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tooltip?: string;
  size?: "sm" | "md" | "lg";
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ tooltip, size = "md", className = "", children, ...props }, ref) => {
    const sizes = { sm: "w-8 h-8 text-sm", md: "w-10 h-10 text-base", lg: "w-12 h-12 text-lg" };
    return (
      <div className="relative group inline-flex">
        <button
          ref={ref}
          className={`${sizes[size]} flex items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all hover:bg-white/20 hover:scale-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
          {...props}
        >
          {children}
        </button>
        {tooltip && (
          <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
            {tooltip}
          </span>
        )}
      </div>
    );
  }
);
IconButton.displayName = "IconButton";
