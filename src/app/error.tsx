"use client";

import { useEffect } from "react";
import { Button, GuideRail } from "@/components/cf/primitives";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Shongket ErrorBoundary]", error);
  }, [error]);

  return (
    <GuideRail className="py-28 text-center">
      <div className="mx-auto max-w-lg space-y-5">
        <div className="font-mono text-5xl font-semibold tabular-nums text-[var(--delta-down)]">
          500
        </div>
        <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Something interrupted this view
        </h1>
        <p className="text-sm text-[var(--fg-300)]">
          An unexpected server or upstream feed error occurred. Retry below or reference correlation ID{" "}
          <code className="rounded bg-[var(--bg-300)] px-1.5 py-0.5 font-mono text-xs text-[var(--fg-100)]">
            {error.digest || "local_runtime"}
          </code>
          .
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button variant="primary" onClick={reset}>
            Retry Request
          </Button>
        </div>
      </div>
    </GuideRail>
  );
}
