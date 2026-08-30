import Link from "next/link";

import { ExitGameLink } from "./exit-game-link";
import { SoundToggle } from "./sound-controller";
import styles from "./trolley.module.css";

type NavigationSection = "play" | "results" | "circle" | "study" | "account";

const NAVIGATION_ITEMS: ReadonlyArray<{
  href: string;
  label: string;
  mobileLabel: string;
  section: NavigationSection;
}> = [
  { href: "/", label: "Play", mobileLabel: "Trolley Game", section: "play" },
  { href: "/results", label: "Your Results", mobileLabel: "Results", section: "results" },
  { href: "/circles", label: "Your Friends", mobileLabel: "Friends", section: "circle" },
  { href: "/account", label: "Account", mobileLabel: "Account", section: "account" },
  { href: "/study", label: "The Study", mobileLabel: "The Study", section: "study" },
];

export function SiteHeader({
  minimal = false,
  currentSection,
  hideNavigation = false,
  soundControl = false,
}: {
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
                aria-label={item.label}
                aria-current={isCurrent ? "page" : undefined}
                className={`${styles.primaryNavLink} ${isCurrent ? styles.primaryNavCurrent : ""}`}
                data-navigation-section={item.section}
                href={item.href}
                key={item.section}
              >
                <span className={styles.desktopNavigationLabel}>{item.label}</span>
                <span aria-hidden="true" className={styles.mobileNavigationLabel}>{item.mobileLabel}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return <footer className={styles.siteFooter}><Link href="/support">Support</Link><span> · </span><Link href="/privacy">Privacy</Link><span> · </span><Link href="/terms">Terms</Link></footer>;
}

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
  return (
    <div className={styles.shell}>
      <SiteHeader currentSection={currentSection} hideNavigation={hideNavigation} minimal={minimal} soundControl={soundControl} />
      {children}
      <SiteFooter />
    </div>
  );
}
