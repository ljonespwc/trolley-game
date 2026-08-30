import type { Metadata } from "next";

export const SITE_URL = "https://trolleygame.com";
export const SITE_NAME = "Trolley Game";
export const STUDY_NAME = "The Trolley Game AI Study";

type SocialTheme = "game" | "study";

type PublicMetadataOptions = {
  title: string;
  description: string;
  path: string;
  theme: SocialTheme;
  image?: string;
  socialTitle?: string;
  kicker?: string;
  type?: "article" | "website";
  absoluteTitle?: boolean;
};

export function socialCardPath({
  title,
  theme,
  image,
  kicker,
}: {
  title: string;
  theme: SocialTheme;
  image?: string;
  kicker?: string;
}) {
  const params = new URLSearchParams({ title, theme });
  if (image) params.set("image", image);
  if (kicker) params.set("kicker", kicker);
  return `/api/social-card?${params.toString()}`;
}

export function createPublicMetadata({
  title,
  description,
  path,
  theme,
  image,
  socialTitle = title,
  kicker,
  type = "website",
  absoluteTitle = false,
}: PublicMetadataOptions): Metadata {
  const socialImage = {
    url: socialCardPath({ title: socialTitle, theme, image, kicker }),
    width: 1200,
    height: 630,
    alt: `${socialTitle} — ${theme === "study" ? STUDY_NAME : SITE_NAME}`,
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: new URL(path, SITE_URL).toString() },
    openGraph: {
      type,
      locale: "en_US",
      url: new URL(path, SITE_URL).toString(),
      siteName: theme === "study" ? STUDY_NAME : SITE_NAME,
      title: socialTitle,
      description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
  };
}

export function createPrivateMetadata(title: string, description?: string): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false },
  };
}
