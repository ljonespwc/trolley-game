import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

import { SoundControllerProvider } from "@/components/trolley/sound-controller";
import { SITE_URL } from "@/lib/site-metadata";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Trolley Game",
    template: "%s · Trolley Game",
  },
  description: "Play through ten difficult Trolley Problem scenarios, make your choices, and see how other players responded.",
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
