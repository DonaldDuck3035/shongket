"use client";

import React, { useEffect, useState } from "react";
import { PillTabs, StatusBadge } from "@/components/cf/primitives";
import type { TaxCalculationResult } from "@/lib/market/tax-engine";
import type { ResidencyStatus } from "@/lib/types";
import { formatBdt } from "@/lib/utils";

export default function TaxCenterPage() {
  const [residency, setResidency] = useState<ResidencyStatus>("resident");
  const [tax, setTax] = useState<TaxCalculationResult | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch(`/api/portfolio?residency=${residency}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setTax(data.summary);
      }
    })();
  }, [residency]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            2026–27 NBR Tax Center
          </h1>
          <p className="mt-1 text-xs text-[var(--fg-300)]">
            Models Income Tax Act 2023 listed-share rules: Tk 50 lakh CGT exemption for ordinary individuals, 15% flat CGT above threshold, and residency-specific dividend WHT.
          </p>
        </div>
        <PillTabs<ResidencyStatus>
          compact
          value={residency}
          onChange={setResidency}
          options={[
            { value: "resident", label: "Resident" },
            { value: "nrb", label: "NRB (25% WHT)" },
            { value: "corporate", label: "Corporate" },
            { value: "sponsor", label: "Sponsor (Sec 135)" },
          ]}
        />
      </div>

      {tax?.sponsorSourceTaxNote ? (
        <div className="rounded-sm border border-[var(--status-amber)]/40 bg-[var(--status-amber)]/10 p-4 text-xs text-[var(--status-amber)]">
          {tax.sponsorSourceTaxNote}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono tabular-nums">
        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[10px] uppercase text-[var(--fg-300)]">Realized Capital Gain</div>
          <div className="mt-1 text-2xl font-semibold text-[var(--fg-200)]">
            {tax ? formatBdt(tax.totalRealizedGainBdt, 0) : "—"}
          </div>
          <div className="mt-1 text-[11px] text-[var(--fg-300)]">
            Exempt: {tax ? formatBdt(tax.cgtExemptionBdt, 0) : "—"}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[10px] uppercase text-[var(--fg-300)]">Capital Gains Tax ({tax?.capitalGainsTaxRatePct ?? 15}%)</div>
          <div className="mt-1 text-2xl font-semibold text-[var(--fg-200)]">
            {tax ? formatBdt(tax.capitalGainsTaxBdt, 0) : "—"}
          </div>
          <div className="mt-1 text-[11px] text-[var(--fg-300)]">
            Taxable base: {tax ? formatBdt(tax.taxableCapitalGainBdt, 0) : "—"}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[10px] uppercase text-[var(--fg-300)]">Dividend WHT ({tax?.dividendWhtRatePct ?? 15}%)</div>
          <div className="mt-1 text-2xl font-semibold text-[var(--fg-200)]">
            {tax ? formatBdt(tax.dividendWhtBdt, 0) : "—"}
          </div>
          <div className="mt-1 text-[11px] text-[var(--fg-300)]">
            Gross div: {tax ? formatBdt(tax.grossDividendsBdt, 0) : "—"}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--accent-100)]/40 bg-[var(--accent-100)]/10 p-5">
          <div className="text-[10px] uppercase text-[var(--accent-100)]">Total Est. Liability</div>
          <div className="mt-1 text-2xl font-semibold text-[var(--fg-200)]">
            {tax ? formatBdt(tax.totalEstimatedTaxBdt, 0) : "—"}
          </div>
          <div className="mt-1">
            <StatusBadge tone="accent">FY26–27 Estimate</StatusBadge>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <div className="border-b border-[var(--border-100)] bg-[var(--bg-content)] px-4 py-3 text-sm font-semibold text-[var(--fg-200)]">
          Per-Ticker Dividend WHT & Realized Gain Schedule
        </div>
        <table className="w-full min-w-[640px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] text-[10px] uppercase text-[var(--fg-300)]">
              <th className="py-2.5 px-4">Ticker</th>
              <th className="py-2.5 px-3 text-right">Realized Gain</th>
              <th className="py-2.5 px-3 text-right">Gross Div</th>
              <th className="py-2.5 px-3 text-right">WHT Deducted</th>
              <th className="py-2.5 px-3 text-right">Net Div</th>
              <th className="py-2.5 px-4 text-right">Fees Paid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {tax?.holdings.map((h) => (
              <tr key={h.ticker}>
                <td className="py-2.5 px-4 font-semibold">{h.ticker}</td>
                <td className="py-2.5 px-3 text-right">{formatBdt(h.realizedGainBdt, 0)}</td>
                <td className="py-2.5 px-3 text-right">{formatBdt(h.grossDividendsBdt, 0)}</td>
                <td className="py-2.5 px-3 text-right text-[var(--status-amber)]">{formatBdt(h.dividendWhtBdt, 0)}</td>
                <td className="py-2.5 px-3 text-right text-[var(--delta-up)]">{formatBdt(h.netDividendsBdt, 0)}</td>
                <td className="py-2.5 px-4 text-right text-[var(--fg-300)]">{formatBdt(h.totalFeesBdt, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
