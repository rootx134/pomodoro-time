"use client";
import { Icon } from "@/components/ui/Icon";

interface YouTubeBackgroundProps {
  dimLevel: number; // 0-100
  showPlaceholder: boolean; // true when host moved into a Document PiP window
  slotRef: React.RefObject<HTMLDivElement | null>;
  imageStyle?: React.CSSProperties | null; // when set, cover the video with an image
}

export function YouTubeBackground({ dimLevel, showPlaceholder, slotRef, imageStyle }: YouTubeBackgroundProps) {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#0f0e17]">
      {/* cover wrapper = main slot where the player host lives */}
      <div
        ref={slotRef}
        className="absolute"
        style={{
          width: "177.78vh",
          height: "56.25vw",
          minWidth: "100%",
          minHeight: "100%",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          visibility: showPlaceholder ? "hidden" : "visible",
        }}
      />
      {showPlaceholder && (
        <div className="absolute inset-0 flex items-center justify-center text-white/35">
          <div className="text-center">
            <Icon name="pip" size={48} className="mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-sm">Đang phát trong cửa sổ nổi</p>
          </div>
        </div>
      )}
      {/* image background covers the video (audio keeps playing behind) */}
      {imageStyle && <div className="absolute inset-0" style={imageStyle} />}
      {/* dim overlay */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: `rgba(0,0,0,${dimLevel / 100})` }}
      />
    </div>
  );
}
