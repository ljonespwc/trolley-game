"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const STUDY_NAVIGATION = [
  { href: "/study/atlas", label: "Dilemmas", matches: ["/study/atlas"] },
  { href: "/study/findings", label: "Findings", matches: ["/study/findings", "/study/stories"] },
  { href: "/study/models", label: "Frontier Four", matches: ["/study/models"] },
  { href: "/study/methods", label: "Methods", matches: ["/study/methods"] },
] as const;

export function StudyNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Study navigation">
      {STUDY_NAVIGATION.map((item) => {
        const isCurrent = item.matches.some((prefix) => pathname.startsWith(prefix));
        return (
          <Link aria-current={isCurrent ? "page" : undefined} href={item.href} key={item.href}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
