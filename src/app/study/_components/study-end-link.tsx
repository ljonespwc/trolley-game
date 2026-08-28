import Link from "next/link";

import styles from "./study-end-link.module.css";

export function StudyEndLink({
  href,
  children,
  className,
}: Readonly<{
  href: string;
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <Link className={`${styles.link} ${className ?? ""}`} href={href}>
      {children} <span aria-hidden="true">→</span>
    </Link>
  );
}
