import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

import { SoundControllerProvider } from "@/components/trolley/sound-controller";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_BASE_URL ?? "http://localhost:3000"),
  title: {
    default: "Trolley",
    template: "%s · Trolley",
  },
  description: "Make ten impossible Trolley decisions, then compare your choices with AI and friends.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SoundControllerProvider>{children}</SoundControllerProvider>
        <Analytics />
      </body>
    </html>
  );
}
