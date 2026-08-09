import Link from "next/link";

import styles from "./trolley.module.css";

export function AppShell({
  children,
  minimal = false,
  statusLabel = "Playing",
  accountControl,
  currentPageLabel,
  hideNavigation = false,
}: {
  children: React.ReactNode;
  minimal?: boolean;
  statusLabel?: string;
  accountControl?: { href: string; label: string };
  currentPageLabel?: string;
  hideNavigation?: boolean;
}) {
  return (
    <div className={styles.shell}>
      <header className={styles.siteHeader}>
        <Link className={styles.wordmark} href="/" aria-label="Trolley home">
          Trolley<span className={styles.wordmarkMark}>.</span>
        </Link>
        {hideNavigation ? null : minimal ? (
          <span className={styles.accountControl} aria-label={`${statusLabel} has minimized navigation`}>
            {statusLabel}
          </span>
        ) : currentPageLabel ? (
          <span aria-current="page" className={styles.accountControl}>
            {currentPageLabel}
          </span>
        ) : accountControl ? (
          <Link className={styles.accountControl} href={accountControl.href}>
            {accountControl.label}
          </Link>
        ) : (
          <Link className={styles.accountControl} href="/results">All Results</Link>
        )}
      </header>
      {children}
      <footer className={styles.siteFooter}><Link href="/support">Support</Link><span> · </span><Link href="/privacy">Privacy</Link><span> · </span><Link href="/terms">Terms</Link></footer>
    </div>
  );
}
