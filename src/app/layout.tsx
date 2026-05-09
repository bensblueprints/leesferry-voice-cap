import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cap — Lees Ferry On The Fly AI",
  description: "Talk to Cap, Dave Trimble's AI deckhand for Lees Ferry On The Fly in Marble Canyon, Arizona.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
