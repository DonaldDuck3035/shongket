"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/cf/primitives";
import type { DseSecurity } from "@/lib/types";
import { formatCrore, formatPct } from "@/lib/utils";

export function CompareClient({
  securities,
  initialTickers,
}: {
  securities: DseSecurity[];
  initialTickers: string[];
}) {
  const [selected, setSelected] = useState<string[]>(initialTickers.slice(0, 4));

  const picked = useMemo(
    () =>
      selected
        .map((t) => securities.find((s) => s.ticker === t))
        .filter((s): s is DseSecurity => Boolean(s)),
    [selected, securities]
  );

  const toggleTicker = (ticker: string) => {
    setSelected((prev) => {
      if (prev.includes(ticker)) {
        return prev.length > 1 ? prev.filter((t) => t !== ticker) : prev;
      }
      if (prev.length >= 4) return [...prev.slice(1), ticker];
      return [...prev, ticker];
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
        <div className="mb-2.5 font-mono text-[11px] uppercase text-[var(--fg-300)]">
          Select up to 4 DSE tickers ({selected.length}/4 active)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {securities.map((s) => {
            const active = selected.includes(s.ticker);
            return (
              <button
                key={s.ticker}
                type="button"
                onClick={() => toggleTicker(s.ticker)}
                className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--accent-100)] bg-[var(--accent-100)] text-[#fffbf5]"
                    : "border-[var(--border-100)] text-[var(--fg-300)] hover:text-[var(--fg-100)]"
                }`}
              >
                {s.ticker}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <table className="w-full min-w-[640px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] bg-[var(--bg-content)]">
              <th className="sticky-col bg-[var(--bg-content)] py-3.5 px-4 text-[10px] uppercase text-[var(--fg-300)]">Metric</th>
              {picked.map((s) => (
                <th key={s.ticker} className="py-3.5 px-4 text-right">
                  <Link href={`/company/${s.ticker}`} className="text-sm font-semibold text-[var(--fg-200)] hover:text-[var(--accent-100)]">
                    {s.ticker}
                  </Link>
                  <div className="font-sans text-[10px] font-normal text-[var(--fg-300)]">{s.sector}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {[
              { label: "LTP (Tk)", fn: (s: DseSecurity) => `৳${s.ltp.toFixed(2)}` },
              { label: "Session Change", fn: (s: DseSecurity) => formatPct(s.changePct) },
              { label: "Market Cap", fn: (s: DseSecurity) => formatCrore(s.marketCapCr, 0) },
              { label: "P/E (TTM)", fn: (s: DseSecurity) => (s.peRatio !== null ? `${s.peRatio}×` : "Neg") },
              { label: "P/B Ratio", fn: (s: DseSecurity) => `${s.pbRatio}×` },
              { label: "Cash Div Yield", fn: (s: DseSecurity) => `${s.dividendYieldPct.toFixed(1)}%` },
              { label: "ROE (%)", fn: (s: DseSecurity) => `${s.roePct.toFixed(1)}%` },
              { label: "OCF / EPS Ratio", fn: (s: DseSecurity) => `${s.forensic.cashConversionRatio.toFixed(2)}×` },
              { label: "Beneish M-Score", fn: (s: DseSecurity) => s.forensic.beneishMScore.toFixed(2) },
              { label: "Piotroski F-Score", fn: (s: DseSecurity) => `${s.forensic.piotroskiFScore} / 9` },
              { label: "Sponsor Holding", fn: (s: DseSecurity) => `${s.forensic.sponsorHoldingPct.toFixed(1)}%` },
              { label: "Foreign Holding", fn: (s: DseSecurity) => `${s.forensic.foreignHoldingPct.toFixed(1)}%` },
              { label: "Bank NPL %", fn: (s: DseSecurity) => (s.bankMetrics ? `${s.bankMetrics.nplPct}%` : "—") },
              { label: "Bank CAR %", fn: (s: DseSecurity) => (s.bankMetrics ? `${s.bankMetrics.carPct}%` : "—") },
            ].map((row) => (
              <tr key={row.label} className="hover:bg-[var(--bg-300)]">
                <td className="sticky-col py-2.5 px-4 font-sans text-[var(--fg-100)]">{row.label}</td>
                {picked.map((s) => (
                  <td key={s.ticker} className="py-2.5 px-4 text-right text-[var(--fg-200)]">
                    {row.fn(s)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="sticky-col py-3 px-4 font-sans text-[var(--fg-100)]">Audit Opinion</td>
              {picked.map((s) => (
                <td key={s.ticker} className="py-3 px-4 text-right">
                  <StatusBadge tone={s.forensic.auditOpinion === "UNQUALIFIED" ? "up" : s.forensic.auditOpinion === "QUALIFIED" ? "down" : "amber"}>
                    {s.forensic.auditOpinion === "UNQUALIFIED" ? "Clean" : s.forensic.auditOpinion === "QUALIFIED" ? "Qualified" : "EoM"}
                  </StatusBadge>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
