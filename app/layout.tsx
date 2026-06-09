import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pomodoro Time",
  description: "Focus timer with YouTube background music",
  openGraph: {
    title: "Pomodoro Time",
    description: "Focus timer with YouTube background music",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
