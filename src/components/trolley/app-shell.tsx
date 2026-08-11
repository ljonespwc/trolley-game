import Link from "next/link";

import { ExitGameLink } from "./exit-game-link";
import { SoundToggle } from "./sound-controller";
import styles from "./trolley.module.css";

type NavigationSection = "play" | "results" | "circle" | "account";

const NAVIGATION_ITEMS: ReadonlyArray<{
  href: string;
  label: string;
  section: NavigationSection;
}> = [
  { href: "/", label: "Play", section: "play" },
  { href: "/results", label: "Your Results", section: "results" },
  { href: "/circles", label: "Your Friends", section: "circle" },
  { href: "/account", label: "Account", section: "account" },
];

export function AppShell({
  children,
  minimal = false,
  currentSection,
  hideNavigation = false,
  soundControl = false,
}: {
  children: React.ReactNode;
  minimal?: boolean;
  currentSection?: NavigationSection;
  hideNavigation?: boolean;
  soundControl?: boolean;
}) {
  const wordmark = (
    <>
      Trolley Game<span className={styles.wordmarkMark}>.</span>
    </>
  );

  return (
    <div className={styles.shell}>
      <header className={`${styles.siteHeader} ${minimal || hideNavigation ? styles.siteHeaderFocused : ""}`}>
        {minimal || hideNavigation ? (
          <span className={styles.wordmark}>{wordmark}</span>
        ) : (
          <Link className={styles.wordmark} href="/" aria-label="Trolley Game home">
            {wordmark}
          </Link>
        )}
        {hideNavigation ? null : minimal ? (
          <div className={styles.focusedNavigation}>
            {soundControl ? <SoundToggle /> : null}
            <ExitGameLink />
          </div>
        ) : (
          <nav aria-label="Primary navigation" className={styles.primaryNav}>
            {NAVIGATION_ITEMS.map((item) => {
              const isCurrent = item.section === currentSection;
              return (
                <Link
                  aria-current={isCurrent ? "page" : undefined}
                  className={`${styles.primaryNavLink} ${isCurrent ? styles.primaryNavCurrent : ""}`}
                  href={item.href}
                  key={item.section}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>
      {children}
      <footer className={styles.siteFooter}><Link href="/support">Support</Link><span> · </span><Link href="/privacy">Privacy</Link><span> · </span><Link href="/terms">Terms</Link></footer>
    </div>
  );
}
