import Link from "next/link";
import { Calendar, Clock, Landmark } from "lucide-react";
import { GuideRail, StatusBadge } from "@/components/cf/primitives";
import { DseTopologyLoader } from "@/components/visuals/dse-topology-loader";
import { DSE_HOLIDAYS_2026_2027, getDseSessionStatus } from "@/lib/market/dse-clock";
import { getMarketSnapshot } from "@/lib/market/dse-feed";
import { formatCrore, formatPct } from "@/lib/utils";

export const revalidate = 60;

export const metadata = {
  title: "DSE Market Pulse & Macro Yield Curve",
  description:
    "Live Dhaka Stock Exchange session state, 3D sector liquidity topology, top gainers/losers, and Bangladesh T-Bill/Sanchaypatra yield comparisons.",
};

export default async function MarketsPage() {
  const snapshot = await getMarketSnapshot();
  const clock = getDseSessionStatus();
  const { macro, sectors, securities } = snapshot;

  const gainers = [...securities].sort((a, b) => b.changePct - a.changePct).slice(0, 6);
  const losers = [...securities].sort((a, b) => a.changePct - b.changePct).slice(0, 6);

  return (
    <div>
      <GuideRail className="py-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
              DSE Market Pulse & Macro Benchmarks
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--fg-300)]">
              Equity returns in Bangladesh mean little without comparing against 364-day Treasury Bills, Sanchaypatra yields, CPI inflation, and USD/BDT depreciation.
            </p>
          </div>
          <StatusBadge tone={clock.isMarketOpen ? "up" : "amber"}>
            <Clock className="h-3 w-3" />
            {clock.label} · {clock.dhakaTimeText}
          </StatusBadge>
        </div>

        <div className="mt-8">
          <DseTopologyLoader sectors={sectors} heightClass="h-[460px]" />
        </div>
      </GuideRail>

      {/* Macro Yield Curve */}
      <GuideRail className="py-12">
        <div className="mb-6 flex items-center gap-2">
          <Landmark className="h-5 w-5 text-[var(--accent-100)]" />
          <h2 className="text-2xl font-medium text-[var(--fg-200)]">Bangladesh Yield Curve & Macro Hurdle Rates</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 font-mono tabular-nums">
          {[
            { label: "91d T-Bill", value: `${macro.tbill91dPct}%` },
            { label: "364d T-Bill", value: `${macro.tbill364dPct}%` },
            { label: "5Y BGTB", value: `${macro.bgtb5yPct}%` },
            { label: "10Y BGTB", value: `${macro.bgtb10yPct}%` },
            { label: "Sanchaypatra", value: `${macro.sanchaypatra5yPct}%` },
            { label: "BD CPI Inflation", value: `${macro.cpiInflationPct}%` },
          ].map((m) => (
            <div key={m.label} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
              <div className="text-[11px] text-[var(--fg-300)]">{m.label}</div>
              <div className="mt-1.5 text-2xl font-semibold text-[var(--fg-200)]">{m.value}</div>
            </div>
          ))}
        </div>
      </GuideRail>

      {/* Gainers & Losers */}
      <GuideRail className="py-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] overflow-hidden">
            <div className="border-b border-[var(--border-100)] px-5 py-3.5 text-sm font-semibold text-[var(--delta-up)]">
              Top Session Gainers
            </div>
            <div className="divide-y divide-[var(--border-100)] font-mono text-xs tabular-nums">
              {gainers.map((s) => (
                <Link
                  key={s.ticker}
                  href={`/company/${s.ticker}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-300)]"
                >
                  <div>
                    <div className="font-semibold text-[var(--fg-200)]">{s.ticker}</div>
                    <div className="text-[11px] text-[var(--fg-300)] font-sans">{s.sector}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[var(--fg-100)]">৳{s.ltp.toFixed(2)}</div>
                    <div className="text-[var(--delta-up)]">{formatPct(s.changePct)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] overflow-hidden">
            <div className="border-b border-[var(--border-100)] px-5 py-3.5 text-sm font-semibold text-[var(--delta-down)]">
              Top Session Decliners
            </div>
            <div className="divide-y divide-[var(--border-100)] font-mono text-xs tabular-nums">
              {losers.map((s) => (
                <Link
                  key={s.ticker}
                  href={`/company/${s.ticker}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-300)]"
                >
                  <div>
                    <div className="font-semibold text-[var(--fg-200)]">{s.ticker}</div>
                    <div className="text-[11px] text-[var(--fg-300)] font-sans">{s.sector}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[var(--fg-100)]">৳{s.ltp.toFixed(2)}</div>
                    <div className="text-[var(--delta-down)]">{formatPct(s.changePct)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </GuideRail>

      {/* Sector Summary & Holiday Calendar */}
      <GuideRail className="py-12" showBottomBorder={false}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 overflow-x-auto">
            <h2 className="mb-4 text-lg font-medium text-[var(--fg-200)]">Sector Valuation & Breadth</h2>
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border-100)] text-[10px] uppercase text-[var(--fg-300)]">
                  <th className="py-2 pr-3">Sector</th>
                  <th className="py-2 px-3">Turnover</th>
                  <th className="py-2 px-3">Avg P/E</th>
                  <th className="py-2 px-3">A/D</th>
                  <th className="py-2 pl-3 text-right">Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-100)]">
                {sectors.map((sec) => (
                  <tr key={sec.sector} className="hover:bg-[var(--bg-300)]">
                    <td className="py-2.5 pr-3 font-sans font-medium text-[var(--fg-100)]">{sec.sector}</td>
                    <td className="py-2.5 px-3">{formatCrore(sec.turnoverCr, 1)}</td>
                    <td className="py-2.5 px-3">{sec.avgPe > 0 ? `${sec.avgPe}×` : "—"}</td>
                    <td className="py-2.5 px-3 text-[var(--fg-300)]">{sec.advances}↑ {sec.declines}↓</td>
                    <td className={`py-2.5 pl-3 text-right font-semibold ${sec.changePct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
                      {formatPct(sec.changePct)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--fg-200)]">
              <Calendar className="h-4 w-4 text-[var(--accent-100)]" />
              DSE Trading & Holiday Schedule
            </div>
            <p className="mb-4 text-xs text-[var(--fg-300)]">
              Sun–Thu continuous trading 10:00–14:20 BST, post-close VWAP 14:20–14:30 BST. Fri–Sat weekend freeze.
            </p>
            <ul className="space-y-2 text-xs">
              {DSE_HOLIDAYS_2026_2027.slice(0, 8).map((h) => (
                <li key={h.date} className="flex items-start justify-between gap-2 border-b border-[var(--border-100)] pb-2">
                  <span className="text-[var(--fg-100)]">{h.name}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--fg-300)] shrink-0">{h.date}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GuideRail>
    </div>
  );
}
