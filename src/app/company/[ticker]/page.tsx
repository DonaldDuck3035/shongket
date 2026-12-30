import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { ButtonLink, GuideRail, StatusBadge } from "@/components/cf/primitives";
import { ForensicGauges } from "@/components/visuals/forensic-gauges";
import { TotalReturnChart } from "@/components/visuals/total-return-chart";
import { getMarketSnapshot, getSecurityByTicker } from "@/lib/market/dse-feed";
import { formatCrore, formatPct } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ticker: string }>;
}): Promise<Metadata> {
  const { ticker } = await params;
  const sec = await getSecurityByTicker(ticker);
  if (!sec) return { title: "Ticker Not Found" };
  return {
    title: `${sec.ticker} — ${sec.name} Analysis, Total Return & Forensics`,
    description: sec.summary,
  };
}

export default async function CompanyDossierPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const [security, snapshot] = await Promise.all([
    getSecurityByTicker(ticker),
    getMarketSnapshot(),
  ]);

  if (!security) {
    notFound();
  }

  const companyDisclosures = snapshot.disclosures.filter((d) => d.ticker === security.ticker);
  const companyBlocks = snapshot.blockTrades.filter((b) => b.ticker === security.ticker);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Corporation",
    name: security.name,
    tickerSymbol: `DSE:${security.ticker}`,
    description: security.summary,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GuideRail className="py-10">
        <Link
          href="/screener"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-300)] hover:text-[var(--accent-100)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Screener
        </Link>

        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
                {security.ticker}
              </h1>
              <StatusBadge tone={security.category === "A" ? "up" : security.category === "Z" ? "down" : "amber"}>
                Category {security.category}
              </StatusBadge>
              {security.spotMarket ? <StatusBadge tone="amber">Spot Market</StatusBadge> : null}
              {security.forensic.floorRisk ? <StatusBadge tone="down">Floor Overhang Risk</StatusBadge> : null}
            </div>
            <div className="mt-1 text-base text-[var(--fg-100)]">
              {security.name} <span className="text-[var(--fg-300)]">· {security.nameBn}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--fg-300)]">{security.summary}</p>
          </div>

          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 min-w-[260px] font-mono tabular-nums">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-3xl font-semibold text-[var(--fg-200)]">৳{security.ltp.toFixed(2)}</span>
              <span className={`text-sm font-semibold ${security.changePct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
                {formatPct(security.changePct)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border-100)] pt-3 text-[11px] text-[var(--fg-300)]">
              <div>Prev Close: <span className="text-[var(--fg-100)]">৳{security.prevClose}</span></div>
              <div>Turnover: <span className="text-[var(--fg-100)]">{formatCrore(security.turnoverCr, 2)}</span></div>
              <div>Circuit Low: <span className="text-[var(--fg-100)]">৳{security.circuitBreakerLow}</span></div>
              <div>Circuit High: <span className="text-[var(--fg-100)]">৳{security.circuitBreakerHigh}</span></div>
            </div>
            <div className="mt-3 pt-2 border-t border-[var(--border-100)] flex items-center justify-between text-[10px]">
              <span className="text-[var(--status-amber)]">Delayed ≥15m</span>
              <span className="text-[var(--fg-300)]">{snapshot.macro.asOfBst}</span>
            </div>
          </div>
        </div>

        {/* Key Valuation Strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8 font-mono tabular-nums">
          {[
            { label: "Market Cap", value: formatCrore(security.marketCapCr, 0) },
            { label: "Free Float", value: formatCrore(security.freeFloatMarketCapCr, 0) },
            { label: "P/E (TTM)", value: security.peRatio !== null ? `${security.peRatio}×` : "Neg" },
            { label: "P/B Ratio", value: `${security.pbRatio}×` },
            { label: "EPS (TTM)", value: `৳${security.epsTtm.toFixed(2)}` },
            { label: "NOCFPS", value: `৳${security.nocfpsTtm.toFixed(2)}` },
            { label: "Div Yield", value: `${security.dividendYieldPct.toFixed(1)}%` },
            { label: "ROE", value: `${security.roePct.toFixed(1)}%` },
          ].map((item) => (
            <div key={item.label} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-3">
              <div className="text-[10px] text-[var(--fg-300)]">{item.label}</div>
              <div className="mt-1 text-sm font-semibold text-[var(--fg-200)]">{item.value}</div>
            </div>
          ))}
        </div>
      </GuideRail>

      {/* Total-Return & Benchmark Chart */}
      <GuideRail className="py-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[var(--fg-200)]">
              Corporate-Action Adjusted Total Return
            </h2>
            <p className="text-xs text-[var(--fg-300)]">
              Switch between Total Return, Bonus-Adjusted, Raw Price, and USD Real (NRB) returns benchmarked against BD risk-free rates.
            </p>
          </div>
          <ButtonLink href={`/compare?tickers=${security.ticker},SQURPHARMA,BRACBANK`} variant="secondary" size="sm">
            Compare Peers
          </ButtonLink>
        </div>
        <TotalReturnChart
          ticker={security.ticker}
          history={security.history}
          corporateActions={security.corporateActions}
        />
      </GuideRail>

      {/* Forensic Gauges */}
      <GuideRail className="py-12">
        <h2 className="mb-5 text-2xl font-medium tracking-[-0.02em] text-[var(--fg-200)]">
          Forensic Quality & Shareholding Breakdown
        </h2>
        <ForensicGauges security={security} />
      </GuideRail>

      {/* 5Y Standardized Financial Table */}
      <GuideRail className="py-12">
        <h2 className="mb-5 text-2xl font-medium tracking-[-0.02em] text-[var(--fg-200)]">
          Standardized 5-Year Financial Statements
        </h2>
        <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
          <table className="w-full min-w-[680px] text-left font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[var(--border-100)] bg-[var(--bg-content)] text-[10px] uppercase text-[var(--fg-300)]">
                <th className="sticky-col bg-[var(--bg-content)] py-3 px-4">Metric</th>
                {security.financials.map((f) => (
                  <th key={f.year} className="py-3 px-4 text-right">FY{String(f.year).slice(-2)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-100)]">
              {[
                { label: "Revenue (Tk Cr)", fn: (f: (typeof security.financials)[0]) => f.revenueCr.toLocaleString("en-IN") },
                { label: "Net Income (Tk Cr)", fn: (f: (typeof security.financials)[0]) => f.netIncomeCr.toLocaleString("en-IN") },
                { label: "Operating Cash Flow (Cr)", fn: (f: (typeof security.financials)[0]) => f.operatingCashFlowCr.toLocaleString("en-IN") },
                { label: "EPS (Tk)", fn: (f: (typeof security.financials)[0]) => f.eps.toFixed(2) },
                { label: "NOCFPS (Tk)", fn: (f: (typeof security.financials)[0]) => f.nocfps.toFixed(2) },
                { label: "NAV / Share (Tk)", fn: (f: (typeof security.financials)[0]) => f.navPerShare.toFixed(2) },
                { label: "Cash Dividend (%)", fn: (f: (typeof security.financials)[0]) => `${f.cashDividendPct}%` },
                { label: "Bonus Dividend (%)", fn: (f: (typeof security.financials)[0]) => `${f.stockDividendPct}%` },
                { label: "ROE (%)", fn: (f: (typeof security.financials)[0]) => `${f.roePct.toFixed(1)}%` },
                { label: "Debt / Equity", fn: (f: (typeof security.financials)[0]) => `${f.debtToEquity.toFixed(2)}×` },
              ].map((row) => (
                <tr key={row.label} className="hover:bg-[var(--bg-300)]">
                  <td className="sticky-col py-2.5 px-4 font-sans text-[var(--fg-100)]">{row.label}</td>
                  {security.financials.map((f) => (
                    <td key={f.year} className="py-2.5 px-4 text-right text-[var(--fg-200)]">
                      {row.fn(f)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GuideRail>

      {/* Disclosures & Block Trades */}
      <GuideRail className="py-12" showBottomBorder={false}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
            <h3 className="text-lg font-medium text-[var(--fg-200)] mb-4">Company PSI Filings</h3>
            {companyDisclosures.length === 0 ? (
              <p className="text-xs text-[var(--fg-300)] flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                No recent PSI alerts in the latest 7-day window. View the full feed in{" "}
                <Link href="/disclosures" className="text-[var(--accent-100)] underline">Disclosures</Link>.
              </p>
            ) : (
              <div className="space-y-3">
                {companyDisclosures.map((d) => (
                  <div key={d.id} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] p-3.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--fg-300)]">
                      <span>{d.category.replace(/_/g, " ")}</span>
                      <span>{d.publishedAtBst}</span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-[var(--fg-200)]">{d.titleEn}</div>
                    <div className="mt-1 text-xs text-[var(--fg-300)]">{d.summaryEn}</div>
                    <div className="mt-2 text-xs text-[var(--fg-100)] opacity-85">{d.summaryBn}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
            <h3 className="text-lg font-medium text-[var(--fg-200)] mb-4">Recent Block Trades</h3>
            {companyBlocks.length === 0 ? (
              <p className="text-xs text-[var(--fg-300)]">No Tk 5 lakh+ block crosses recorded for {security.ticker} today.</p>
            ) : (
              <div className="space-y-3 font-mono text-xs tabular-nums">
                {companyBlocks.map((b) => (
                  <div key={b.id} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] p-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[var(--fg-200)] font-semibold">VWAP ৳{b.vwapPrice.toFixed(2)}</div>
                      <div className="text-[11px] text-[var(--fg-300)]">{b.quantity.toLocaleString()} shares · {b.timeBst}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[var(--fg-100)]">৳{b.valueLakh.toFixed(2)}L</div>
                      <div className={b.premiumDiscountPct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}>
                        {formatPct(b.premiumDiscountPct)} vs LTP
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </GuideRail>
    </div>
  );
}
