"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useRef } from "react";

import { finalizeCompletedRunAction } from "@/app/play/actions";

export function CompletedRunFinalizer({
  refreshWhenComplete = false,
  runId,
}: {
  refreshWhenComplete?: boolean;
  runId: string;
}) {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    startTransition(() => {
      void finalizeCompletedRunAction({ runId }).then((result) => {
        if (result.ok && refreshWhenComplete) router.refresh();
      }).catch(() => undefined);
    });
  }, [refreshWhenComplete, router, runId]);

  return null;
}
