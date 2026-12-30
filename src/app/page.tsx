import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck, TrendingUp } from "lucide-react";
import { ButtonLink, DotMatrixBand, GuideRail, StatusBadge } from "@/components/cf/primitives";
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

  const topGainers = [...securities].sort((a, b) => b.changePct - a.changePct).slice(0, 4);
  const flaggedCases = securities.filter((s) => s.forensic.auditOpinion !== "UNQUALIFIED" || s.category === "Z").slice(0, 3);

  return (
    <div>
      {/* Hero Banner */}
      <GuideRail className="py-8 sm:py-10" showTopNodes={false}>
        <div className="cf-orange-banner rounded-2xl px-6 py-14 sm:px-12 sm:py-20 text-center">
          <div className="relative z-10 mx-auto max-w-[960px] space-y-6">
            <h1 className="text-[2.35rem] sm:text-[3.5rem] lg:text-[4.1rem] font-medium leading-[0.98] tracking-[-0.03em] text-[#fffbf5]">
              Bloomberg-grade intelligence built for Bangladesh’s equity market
            </h1>
            <p className="mx-auto max-w-[660px] text-base sm:text-lg leading-[1.45] text-[#fffbf5]/90">
              Move beyond raw tickers and scanned PDFs. Analyze DSE stocks with forensic earnings quality, bonus-adjusted total returns, block-market flows, and automated 2026–27 NBR tax reporting.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <ButtonLink href="/screener" variant="inverted" size="lg">
                Open Equity Screener
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink
                href="/auth"
                variant="secondary"
                size="lg"
                className="border-[#fffbf5]/40 text-[#fffbf5] hover:border-[#fffbf5] hover:bg-[#fffbf5]/15 hover:text-[#fffbf5]"
              >
                Try 1-Click Terminal Demo
              </ButtonLink>
            </div>
          </div>
        </div>
      </GuideRail>

      <LiveTickerTape securities={securities} />

      {/* Index Strip */}
      <GuideRail className="py-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            { label: "DSEX Broad", value: macro.dsex.value.toFixed(2), pct: macro.dsex.changePct },
            { label: "DS30 Blue-Chip", value: macro.ds30.value.toFixed(2), pct: macro.ds30.changePct },
            { label: "DSES Shariah", value: macro.dses.value.toFixed(2), pct: macro.dses.changePct },
            { label: "Turnover", value: formatCrore(macro.totalTurnoverCr, 1), sub: `${macro.advances}↑ ${macro.declines}↓ ${macro.unchanged}–` },
            { label: "USD / BDT · 364d T-Bill", value: `৳${macro.usdBdt.toFixed(1)}`, sub: `T-Bill ${macro.tbill364dPct}%` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-3.5"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-300)]">
                {stat.label}
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                <span className="text-lg font-semibold text-[var(--fg-200)]">{stat.value}</span>
                {typeof stat.pct === "number" ? (
                  <span className={`text-xs font-medium ${stat.pct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
                    {formatPct(stat.pct)}
                  </span>
                ) : (
                  <span className="text-[11px] text-[var(--fg-300)]">{stat.sub}</span>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--fg-300)]">
          <span>
            Session: <strong className="text-[var(--fg-100)]">{clock.label}</strong> ({clock.dhakaTimeText}) · {clock.nextEventText}
          </span>
          <StatusBadge tone={macro.isDelayed ? "amber" : "up"}>
            {macro.source === "live_dse" ? "Live DSE Feed" : `Delayed Snapshot · ${macro.asOfBst}`}
          </StatusBadge>
        </div>
      </GuideRail>

      <DotMatrixBand />

      {/* 3D Topology Showcase */}
      <GuideRail className="py-16">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
              Live sector liquidity mapped in three dimensions
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--fg-300)]">
              Height encodes turnover, footprint scales free-float market cap, and top caps trace intraday advance/decline momentum across Dhaka’s core sectors. Hover any monolith to inspect P/E and sector leaders.
            </p>
          </div>
          <ButtonLink href="/markets" variant="secondary" size="md">
            Full Market Pulse
            <ArrowUpRight className="h-4 w-4" />
          </ButtonLink>
        </div>

        <div className="cf-beam-frame">
          <div className="relative z-10 rounded-[5px] bg-[var(--bg-100)] p-1">
            <DseTopologyLoader sectors={sectors} heightClass="h-[440px]" />
          </div>
        </div>
      </GuideRail>

      {/* Bento Capabilities Grid */}
      <GuideRail className="py-16">
        <h2 className="mb-8 text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Closing every data gap left by legacy portals
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-7 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl font-medium tracking-[-0.02em] text-[var(--fg-200)]">
                AI-structured EDGAR for DSE disclosures
              </h3>
              <p className="mt-2 max-w-xl text-sm text-[var(--fg-300)]">
                We separate raw Price Sensitive Information (PSI) feeds into Dividends, Quarterly EPS, Spot-Market orders, Section 135 insider trades, and Audit Notices in English and বাংলা.
              </p>
            </div>
            <div className="mt-6 space-y-2.5">
              {disclosures.slice(0, 3).map((d) => (
                <Link
                  key={d.id}
                  href={`/company/${d.ticker === "MARKET" ? "SQURPHARMA" : d.ticker}`}
                  className="flex items-start justify-between gap-3 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] p-3 hover:border-[var(--accent-100)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-semibold text-[var(--accent-100)]">{d.ticker}</span>
                      <span className="text-[var(--fg-300)]">{d.category.replace(/_/g, " ")}</span>
                    </div>
                    <div className="mt-1 truncate text-sm text-[var(--fg-100)]">{d.titleEn}</div>
                  </div>
                  <StatusBadge tone={d.severity === "critical" ? "down" : d.severity === "positive" ? "up" : "amber"}>
                    {d.publishedAtBst.slice(11, 16)}
                  </StatusBadge>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-sm bg-[var(--accent-100)] p-7 text-[#fffbf5] flex flex-col justify-between">
            <div>
              <TrendingUp className="h-6 w-6 mb-4" />
              <h3 className="text-2xl font-medium tracking-[-0.02em]">
                True total-return & FX reality
              </h3>
              <p className="mt-2 text-sm text-[#fffbf5]/90 leading-relaxed">
                Legacy BD charts break on bonus shares and ignore BDT depreciation. Compare every ticker on Total Return, USD Real Return (NRB), 364d T-Bills, and Sanchaypatra.
              </p>
            </div>
            <div className="mt-6">
              <ButtonLink href="/company/BRACBANK" variant="inverted" size="sm">
                Inspect BRACBANK Dossier
                <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-7">
            <ShieldCheck className="h-5 w-5 text-[var(--delta-down)] mb-3" />
            <h3 className="text-xl font-medium text-[var(--fg-200)]">
              Forensic red-flag radar
            </h3>
            <p className="mt-2 text-xs text-[var(--fg-300)]">
              Automatic detection of qualified audits, Z-category transitions, negative OCF vs EPS, and Bank CAR shortfalls.
            </p>
            <div className="mt-5 space-y-2 font-mono text-xs tabular-nums">
              {flaggedCases.map((fc) => (
                <Link
                  key={fc.ticker}
                  href={`/company/${fc.ticker}`}
                  className="flex items-center justify-between rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 py-2 hover:border-[var(--delta-down)]"
                >
                  <span className="font-semibold text-[var(--fg-200)]">{fc.ticker}</span>
                  <span className="text-[var(--delta-down)]">M-Score {fc.forensic.beneishMScore.toFixed(2)}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-medium text-[var(--fg-200)]">
                  Block market anomalies (Tk 5 Lakh+)
                </h3>
                <p className="mt-1 text-xs text-[var(--fg-300)]">
                  Spot institutional accumulation vs discount exits before they print into public sentiment.
                </p>
              </div>
              <Link href="/block-trades" className="text-xs font-mono text-[var(--accent-100)] hover:underline">
                View all →
              </Link>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--border-100)] text-[10px] uppercase text-[var(--fg-300)]">
                    <th className="py-2 pr-3">Ticker</th>
                    <th className="py-2 px-3">VWAP</th>
                    <th className="py-2 px-3">Public LTP</th>
                    <th className="py-2 px-3">Spread</th>
                    <th className="py-2 pl-3 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-100)]">
                  {blockTrades.slice(0, 4).map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--fg-200)]">
                        <Link href={`/company/${b.ticker}`} className="hover:text-[var(--accent-100)]">{b.ticker}</Link>
                      </td>
                      <td className="py-2.5 px-3">৳{b.vwapPrice.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-[var(--fg-300)]">৳{b.publicLtp.toFixed(2)}</td>
                      <td className={`py-2.5 px-3 font-medium ${b.premiumDiscountPct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
                        {formatPct(b.premiumDiscountPct)}
                      </td>
                      <td className="py-2.5 pl-3 text-right">৳{b.valueLakh.toFixed(1)}L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </GuideRail>

      {/* Top Movers Quick Row */}
      <GuideRail className="py-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--fg-200)]">Today’s session leaders</h2>
          <Link href="/screener" className="font-mono text-xs text-[var(--accent-100)] hover:underline">
            Screen all {securities.length} flagship tickers →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {topGainers.map((s) => (
            <Link
              key={s.ticker}
              href={`/company/${s.ticker}`}
              className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4 hover:border-[var(--accent-100)] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[var(--fg-200)]">{s.ticker}</span>
                <StatusBadge tone="up">{formatPct(s.changePct)}</StatusBadge>
              </div>
              <div className="mt-1 truncate text-xs text-[var(--fg-300)]">{s.name}</div>
              <div className="mt-3 flex items-baseline justify-between font-mono text-xs tabular-nums">
                <span className="text-base font-semibold text-[var(--fg-100)]">৳{s.ltp.toFixed(2)}</span>
                <span className="text-[var(--fg-300)]">P/E {s.peRatio ?? "N/A"}×</span>
              </div>
            </Link>
          ))}
        </div>
      </GuideRail>

      {/* Developer B2B Data API Showcase */}
      <GuideRail className="py-16">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            A clean REST API for brokers, funds & quant teams
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[var(--fg-300)]">
            Replace fragile scraping scripts with versioned endpoints backed by Bearer API keys, sliding-window rate limits, explicit CORS, and Vercel observability metrics.
          </p>
        </div>
        <DeveloperCodeShowcase />
      </GuideRail>

      {/* Dual-Currency Monetization Grid */}
      <GuideRail className="py-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
              Built for Dhaka retail, NRBs & institutions
            </h2>
            <p className="mt-2 text-sm text-[var(--fg-300)]">
              Local bKash/Nagad billing via SSLCommerz alongside Stripe USD/GBP subscriptions for diaspora and institutional desks.
            </p>
          </div>
          <Link href="/pricing" className="font-mono text-xs text-[var(--accent-100)] hover:underline">
            Compare all features →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-[var(--border-100)] bg-[var(--border-100)] md:grid-cols-2 lg:grid-cols-4">
          {Object.values(PLAN_CATALOG).map((plan) => (
            <div key={plan.id} className="flex flex-col justify-between bg-[var(--bg-100)] p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-base font-semibold text-[var(--fg-200)]">{plan.name}</div>
                  {plan.badge ? <StatusBadge tone="accent">{plan.badge}</StatusBadge> : null}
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
                <ul className="mt-5 space-y-2 text-xs text-[var(--fg-100)]">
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
                variant={plan.id === "pro_bdt" ? "primary" : "secondary"}
                size="sm"
                className="mt-6 w-full"
              >
                {plan.id === "free" ? "Start Free" : "Activate / Sandbox"}
              </ButtonLink>
            </div>
          ))}
        </div>
      </GuideRail>

      {/* Bottom Orange CTA */}
      <GuideRail className="py-12" showBottomBorder={false}>
        <div className="cf-orange-banner rounded-2xl px-6 py-14 text-center">
          <div className="relative z-10 mx-auto max-w-2xl space-y-5">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#fffbf5]">
              Launch the terminal with real auth, tax lots & webhooks
            </h2>
            <p className="text-sm sm:text-base text-[#fffbf5]/90">
              Switch instantaneously between Free Retail, Dhaka Pro, London NRB, Institutional TREC, and Platform Admin workspaces to inspect RLS isolation and signed billing events.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink href="/auth" variant="inverted" size="lg">
                Open Live Demo Workspaces
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </GuideRail>
    </div>
  );
}
