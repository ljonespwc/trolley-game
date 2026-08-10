"use client";

import { useEffect } from "react";

export function PreferenceSaveNotice() {
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("preference");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return <p aria-live="polite">Preference saved.</p>;
}
