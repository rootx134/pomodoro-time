import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pomodoro Time",
    short_name: "Pomodoro",
    description: "Focus timer with YouTube background music",
    start_url: "/",
    display: "standalone",
    background_color: "#0f0e17",
    theme_color: "#0f0e17",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
