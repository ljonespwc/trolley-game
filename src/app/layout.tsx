import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

import { SoundControllerProvider } from "@/components/trolley/sound-controller";
import { SITE_URL } from "@/lib/site-metadata";

import "./globals.css";

const metadataOrigin = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(metadataOrigin),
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
