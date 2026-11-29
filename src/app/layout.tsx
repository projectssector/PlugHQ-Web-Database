import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plug HQ | Source from China, delivered in Ghana",
  description:
    "Browse past Plug HQ orders, transparent Ghana Cedi pricing, and request any item you want from China.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
