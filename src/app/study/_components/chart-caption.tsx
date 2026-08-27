import type { ReactNode } from "react";

import styles from "./chart-caption.module.css";

type ChartCaptionProps = {
  as?: "figcaption" | "p";
  children: ReactNode;
  id?: string;
  separated?: boolean;
  tone?: "light" | "dark";
};

export function ChartCaption({
  as = "figcaption",
  children,
  id,
  separated = false,
  tone = "light",
}: Readonly<ChartCaptionProps>) {
  const className = [
    styles.caption,
    tone === "dark" ? styles.dark : "",
    separated ? styles.separated : "",
  ].filter(Boolean).join(" ");

  if (as === "p") {
    return <p className={className} id={id}>{children}</p>;
  }

  return <figcaption className={className} id={id}>{children}</figcaption>;
}
