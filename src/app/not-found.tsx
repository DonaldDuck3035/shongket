import Link from "next/link";
import { ButtonLink, GuideRail } from "@/components/cf/primitives";

export default function NotFound() {
  return (
    <GuideRail className="py-28 text-center">
      <div className="mx-auto max-w-lg space-y-5">
        <div className="font-mono text-6xl font-semibold tabular-nums text-[var(--accent-100)]">
          404
        </div>
        <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Ticker or route not found
        </h1>
        <p className="text-sm leading-relaxed text-[var(--fg-300)]">
          The requested DSE security, filing, or terminal view does not exist or has been delisted from the active directory.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <ButtonLink href="/screener" variant="primary">
            Open Equity Screener
          </ButtonLink>
          <Link
            href="/"
            className="inline-flex h-[42px] items-center justify-center rounded-full border border-[var(--border-100)] px-5 text-sm font-medium text-[var(--fg-100)] hover:border-[var(--accent-100)]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </GuideRail>
  );
}
