import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldAlert, TrendingUp } from "lucide-react";
import { ButtonLink, GuideRail, StatusBadge } from "@/components/cf/primitives";
import { DeveloperCodeShowcase, LiveTickerTape } from "@/components/marketing/home-client";
import { DseTopologyLoader } from "@/components/visuals/dse-topology-loader";
import { PLAN_CATALOG } from "@/lib/billing";
import { getDseSessionStatus } from "@/lib/market/dse-clock";
import { getMarketSnapshot } from "@/lib/market/dse-feed";
import { formatCrore, formatPct } from "@/lib/utils";

export const revalidate = 60;

export default async function HomePage() {
  const snapshot = await getMarketSnapshot();
  const clock = getDseSessionStatus();
  const { macro, securities, sectors, disclosures, blockTrades } = snapshot;

  const topGainers = [...securities].sort((a, b) => b.changePct - a.changePct).slice(0, 5);
  const flaggedCases = securities
    .filter((s) => s.forensic.auditOpinion !== "UNQUALIFIED" || s.category === "Z")
    .slice(0, 4);

  const totalBreadth = Math.max(macro.advances + macro.declines + macro.unchanged, 1);
  const advPct = (macro.advances / totalBreadth) * 100;
  const decPct = (macro.declines / totalBreadth) * 100;

  return (
    <div>
      {/* Persistent Top Market Ticker Tape (TradingView / Yahoo Finance style) */}
      <LiveTickerTape securities={securities} />

      {/* Data-First Market Command Header (Koyfin / TradingView / Yahoo Finance style) */}
      <section className="terminal-hero-surface border-b border-[var(--border-100)]">
        <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={clock.isMarketOpen ? "up" : "amber"}>
                  {clock.label} · {clock.dhakaTimeText}
                </StatusBadge>
                <StatusBadge tone="neutral">
                  {macro.source === "live_dse" ? "Live DSE Feed" : `Delayed ≥${macro.delayMinutes}m`}
                </StatusBadge>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--fg-200)]">
                Institutional equity research for the Dhaka Stock Exchange
              </h1>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--fg-300)]">
                Analyze DSE equities with structured EN/বাংলা filings, Beneish forensic red-flag scoring, bonus-adjusted total returns vs. 364-day T-Bills, Tk 5 lakh+ block crosses, and automated 2026–27 NBR tax reporting.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <ButtonLink href="/screener" variant="primary" size="lg">
                  Open Equity Screener
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/auth" variant="secondary" size="lg">
                  Launch Terminal Demo
                </ButtonLink>
                <ButtonLink href="/compare" variant="secondary" size="lg">
                  Bank CAMELS Matrix
                </ButtonLink>
              </div>

              {/* Quick Ticker Jumps */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="mr-1 font-mono text-[11px] text-[var(--fg-300)]">Quick jump:</span>
                {["SQURPHARMA", "BRACBANK", "GP", "ENVOYTEX", "BEXIMCO", "1STPRIMFMF"].map((t) => (
                  <Link
                    key={t}
                    href={`/company/${t}`}
                    className="rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--fg-100)] hover:border-[var(--accent-200)] hover:text-[var(--accent-200)] transition-colors"
                  >
                    {t}
                  </Link>
                ))}
              </div>
            </div>

            {/* Live DSE Index & Macro Snapshot Card */}
            <div className="lg:col-span-5 rounded-lg border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
              <div className="mb-3 flex items-center justify-between border-b border-[var(--border-100)] pb-2.5">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--fg-200)]">
                  DSE Market Summary
                </span>
                <Link href="/markets" className="font-mono text-[11px] text-[var(--accent-200)] hover:underline">
                  Full Macro →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2.5 font-mono tabular-nums">
                {[
                  { label: "DSEX", value: macro.dsex.value.toFixed(2), pct: macro.dsex.changePct },
                  { label: "DS30", value: macro.ds30.value.toFixed(2), pct: macro.ds30.changePct },
                  { label: "DSES", value: macro.dses.value.toFixed(2), pct: macro.dses.changePct },
                ].map((idx) => (
                  <div
                    key={idx.label}
                    className="rounded-md border border-[var(--border-100)] bg-[var(--bg-200)] p-3"
                  >
                    <div className="text-[10px] text-[var(--fg-300)]">{idx.label}</div>
                    <div className="mt-1 text-base font-semibold text-[var(--fg-200)]">{idx.value}</div>
                    <div
                      className={`mt-0.5 text-[11px] font-medium ${
                        idx.pct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"
                      }`}
                    >
                      {formatPct(idx.pct)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Market Breadth Bar */}
              <div className="mt-4 space-y-1.5 font-mono text-[11px] tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--delta-up)]">{macro.advances} Advancing</span>
                  <span className="text-[var(--fg-300)]">{macro.unchanged} Flat</span>
                  <span className="text-[var(--delta-down)]">{macro.declines} Declining</span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-300)]">
                  <div style={{ width: `${advPct}%`, background: "var(--delta-up)" }} />
                  <div style={{ width: `${100 - advPct - decPct}%`, background: "var(--fg-300)" }} />
                  <div style={{ width: `${decPct}%`, background: "var(--delta-down)" }} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border-100)] pt-3 font-mono text-[11px] tabular-nums">
                <div>
                  <div className="text-[10px] text-[var(--fg-300)]">Turnover</div>
                  <div className="font-semibold text-[var(--fg-200)]">{formatCrore(macro.totalTurnoverCr, 1)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--fg-300)]">USD / BDT</div>
                  <div className="font-semibold text-[var(--fg-200)]">৳{macro.usdBdt.toFixed(1)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--fg-300)]">364d T-Bill</div>
                  <div className="font-semibold text-[var(--status-amber)]">{macro.tbill364dPct}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Research Deck: 3D Sector Topology + Session Watchlist & Forensic Radar */}
      <GuideRail className="py-10">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <DseTopologyLoader sectors={sectors} heightClass="h-[460px]" />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Top Session Movers */}
            <div className="rounded-lg border border-[var(--border-100)] bg-[var(--bg-content)] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--border-100)] bg-[var(--bg-200)] px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--fg-200)]">
                  <TrendingUp className="h-3.5 w-3.5 text-[var(--delta-up)]" />
                  Session Leaders
                </span>
                <Link href="/screener" className="font-mono text-[11px] text-[var(--accent-200)] hover:underline">
                  All {securities.length} →
                </Link>
              </div>
              <div className="divide-y divide-[var(--border-100)] font-mono text-xs tabular-nums">
                {topGainers.map((s) => (
                  <Link
                    key={s.ticker}
                    href={`/company/${s.ticker}`}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-[var(--bg-300)] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--fg-200)]">{s.ticker}</div>
                      <div className="truncate font-sans text-[10px] text-[var(--fg-300)] max-w-[155px]">
                        {s.sector} · P/E {s.peRatio ?? "Neg"}×
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[var(--fg-100)]">৳{s.ltp.toFixed(2)}</div>
                      <div className="text-[11px] font-medium text-[var(--delta-up)]">
                        {formatPct(s.changePct)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Forensic Red-Flag Watchlist */}
            <div className="rounded-lg border border-[var(--border-100)] bg-[var(--bg-content)] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--border-100)] bg-[var(--bg-200)] px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--fg-200)]">
                  <ShieldAlert className="h-3.5 w-3.5 text-[var(--delta-down)]" />
                  Forensic & Audit Watch
                </span>
                <Link href="/screener" className="font-mono text-[11px] text-[var(--accent-200)] hover:underline">
                  Screen →
                </Link>
              </div>
              <div className="divide-y divide-[var(--border-100)] font-mono text-xs tabular-nums">
                {flaggedCases.map((fc) => (
                  <Link
                    key={fc.ticker}
                    href={`/company/${fc.ticker}`}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-[var(--bg-300)] transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-[var(--fg-200)]">{fc.ticker}</span>
                      <span className="ml-2 text-[10px] text-[var(--fg-300)]">Cat {fc.category}</span>
                    </div>
                    <StatusBadge tone={fc.forensic.auditOpinion === "QUALIFIED" || fc.category === "Z" ? "down" : "amber"}>
                      M {fc.forensic.beneishMScore.toFixed(2)}
                    </StatusBadge>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </GuideRail>

      {/* Structured PSI Filings + Block Market Crosses Deck */}
      <GuideRail className="py-10">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* EDGAR for DSE Filings */}
          <div className="rounded-lg border border-[var(--border-100)] bg-[var(--bg-content)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-100)] bg-[var(--bg-200)] px-5 py-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--fg-200)]">
                  Structured PSI Disclosures (EDGAR for DSE)
                </h2>
                <p className="text-[11px] text-[var(--fg-300)]">
                  Classified corporate actions, Section 135 sponsor filings, and audit notices
                </p>
              </div>
              <Link href="/disclosures" className="font-mono text-xs text-[var(--accent-200)] hover:underline shrink-0">
                All Filings →
              </Link>
            </div>
            <div className="divide-y divide-[var(--border-100)]">
              {disclosures.slice(0, 4).map((d) => (
                <Link
                  key={d.id}
                  href={`/company/${d.ticker === "MARKET" ? "SQURPHARMA" : d.ticker}`}
                  className="flex items-start justify-between gap-3 px-5 py-3.5 hover:bg-[var(--bg-300)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-[var(--accent-200)]">{d.ticker}</span>
                      <span className="text-[var(--fg-300)]">{d.category.replace(/_/g, " ")}</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs font-medium text-[var(--fg-100)]">{d.titleEn}</div>
                  </div>
                  <StatusBadge
                    tone={
                      d.severity === "critical"
                        ? "down"
                        : d.severity === "positive"
                        ? "up"
                        : d.severity === "warning"
                        ? "amber"
                        : "blue"
                    }
                  >
                    {d.publishedAtBst.slice(11, 16)}
                  </StatusBadge>
                </Link>
              ))}
            </div>
          </div>

          {/* Block Market Scanner */}
          <div className="rounded-lg border border-[var(--border-100)] bg-[var(--bg-content)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-100)] bg-[var(--bg-200)] px-5 py-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--fg-200)]">
                  Block Market Flow (Tk 5 Lakh+)
                </h2>
                <p className="text-[11px] text-[var(--fg-300)]">
                  Institutional VWAP premium/discount spreads against public LTP
                </p>
              </div>
              <Link href="/block-trades" className="font-mono text-xs text-[var(--accent-200)] hover:underline shrink-0">
                Full Scanner →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--border-100)] bg-[var(--bg-200)]/60 text-[10px] uppercase text-[var(--fg-300)]">
                    <th className="py-2.5 px-4">Ticker</th>
                    <th className="py-2.5 px-3 text-right">VWAP</th>
                    <th className="py-2.5 px-3 text-right">LTP</th>
                    <th className="py-2.5 px-3 text-right">Spread</th>
                    <th className="py-2.5 px-4 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-100)]">
                  {blockTrades.slice(0, 5).map((b) => (
                    <tr key={b.id} className="hover:bg-[var(--bg-300)] transition-colors">
                      <td className="py-2.5 px-4 font-semibold text-[var(--fg-200)]">
                        <Link href={`/company/${b.ticker}`} className="hover:text-[var(--accent-200)]">
                          {b.ticker}
                        </Link>
                      </td>
                      <td className="py-2.5 px-3 text-right">৳{b.vwapPrice.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right text-[var(--fg-300)]">৳{b.publicLtp.toFixed(2)}</td>
                      <td
                        className={`py-2.5 px-3 text-right font-semibold ${
                          b.premiumDiscountPct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"
                        }`}
                      >
                        {formatPct(b.premiumDiscountPct)}
                      </td>
                      <td className="py-2.5 px-4 text-right">৳{b.valueLakh.toFixed(1)}L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </GuideRail>

      {/* B2B REST Data API Workbench */}
      <GuideRail className="py-12">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--fg-200)]">
              Normalized DSE Data API for Brokers & Quants
            </h2>
            <p className="mt-1 text-sm text-[var(--fg-300)]">
              Replace fragile HTML scrapers with versioned JSON endpoints, SHA-256 Bearer keys, CORS, and sliding-window rate limits.
            </p>
          </div>
          <Link href="/developers" className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent-200)] hover:underline">
            Interactive Sandbox <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <DeveloperCodeShowcase />
      </GuideRail>

      {/* Dual-Currency Subscription Tiers (TradingView / Koyfin clean cards) */}
      <GuideRail className="py-12">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--fg-200)]">
              Plans for Dhaka Retail, NRBs & Institutional Desks
            </h2>
            <p className="mt-1 text-sm text-[var(--fg-300)]">
              Local bKash/Nagad billing via SSLCommerz (`BDT`) paired with Stripe (`USD`) subscriptions and signed webhook verification.
            </p>
          </div>
          <Link href="/pricing" className="font-mono text-xs text-[var(--accent-200)] hover:underline">
            Compare all tiers →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Object.values(PLAN_CATALOG).map((plan) => {
            const featured = plan.id === "pro_bdt";
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-lg border p-5 ${
                  featured
                    ? "border-[var(--accent-100)] bg-[var(--bg-content)]"
                    : "border-[var(--border-100)] bg-[var(--bg-content)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-[var(--fg-200)]">{plan.name}</div>
                    {plan.badge ? <StatusBadge tone={featured ? "accent" : "neutral"}>{plan.badge}</StatusBadge> : null}
                  </div>
                  <div className="mt-4 font-mono tabular-nums">
                    <span className="text-3xl font-semibold text-[var(--fg-200)]">
                      {plan.currency === "BDT"
                        ? plan.priceBdtMonthly === 0
                          ? "৳0"
                          : `৳${plan.priceBdtMonthly}`
                        : `$${plan.priceUsdMonthly}`}
                    </span>
                    <span className="text-xs text-[var(--fg-300)]"> / mo</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--fg-300)]">{plan.description}</p>
                  <ul className="mt-4 space-y-2 text-xs text-[var(--fg-100)]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--delta-up)] mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ButtonLink
                  href={plan.id === "free" ? "/auth?mode=signup" : "/terminal/billing"}
                  variant={featured ? "primary" : "secondary"}
                  size="sm"
                  className="mt-6 w-full"
                >
                  {plan.id === "free" ? "Start Free" : "Open Billing Sandbox"}
                </ButtonLink>
              </div>
            );
          })}
        </div>
      </GuideRail>

      {/* Clean Institutional Workspace CTA (Zero Orange Billboard) */}
      <GuideRail className="py-12" showBottomBorder={false}>
        <div className="terminal-hero-surface rounded-lg border border-[var(--border-100)] px-6 py-10 sm:px-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--fg-200)]">
              Inspect live RLS isolation, NBR tax lots & signed webhooks
            </h2>
            <p className="text-sm text-[var(--fg-300)]">
              Switch instantaneously among five seeded RBAC personas—Free Retail, Dhaka Pro, London NRB, Motijheel TREC Desk, and Platform Admin—in one click.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <ButtonLink href="/auth" variant="primary" size="lg">
              Launch Live Terminal
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/company/BRACBANK" variant="secondary" size="lg">
              Inspect BRACBANK
            </ButtonLink>
          </div>
        </div>
      </GuideRail>
    </div>
  );
}
