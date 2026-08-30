import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter, SiteHeader } from "@/components/trolley/app-shell";
import { STUDY_NAME } from "@/lib/site-metadata";

import { StudyNavigation } from "./_components/study-navigation";
import styles from "./study.module.css";

export const metadata: Metadata = {
  title: {
    default: STUDY_NAME,
    template: `%s · ${STUDY_NAME}`,
  },
};

export default function StudyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={styles.studyFrame}>
      <div className={styles.studyGlobalChrome}>
        <SiteHeader currentSection="study" />
      </div>
      <div className={styles.studyShell}>
        <a className={styles.skipLink} href="#study-content">
          Skip to the study
        </a>
        <header className={styles.studyNav}>
          <Link className={styles.studyWordmark} href="/study">
            <span>The Study</span>
            {" "}
            <span className={styles.studyByline}>by Lance Jones</span>
          </Link>
          <StudyNavigation />
        </header>
        {children}
      </div>
      <div className={styles.studyGlobalChrome}>
        <SiteFooter />
      </div>
    </div>
  );
}
