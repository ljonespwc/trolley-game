"use client";

import { useEffect } from "react";

export function CircleFlashNotice({ children, parameter }: { children: React.ReactNode; parameter: string }) {
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete(parameter);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, [parameter]);

  return children;
}
