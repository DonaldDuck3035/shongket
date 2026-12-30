import React from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { StatusBadge } from "@/components/cf/primitives";
import type { DseSecurity } from "@/lib/types";

export function ForensicGauges({ security }: { security: DseSecurity }) {
  const { forensic, financials, bankMetrics } = security;
  // Map Beneish M-Score from [-3.5, -0.5] to [0%, 100%]
  const mPct = Math.min(100, Math.max(0, ((forensic.beneishMScore + 3.5) / 3.0) * 100));
  const thresholdPct = ((-2.22 + 3.5) / 3.0) * 100;
  const manipRisk = forensic.beneishMScore > -1.78;
  const watchZone = forensic.beneishMScore > -2.22 && !manipRisk;

  const maxEpsOcf = Math.max(
    ...financials.flatMap((f) => [Math.abs(f.eps), Math.abs(f.nocfps)]),
    1
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Beneish M-Score & Audit Status */}
      <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[var(--fg-200)]">Forensic Earnings Quality</h3>
            <p className="mt-1 text-xs text-[var(--fg-300)]">{forensic.auditNote}</p>
          </div>
          <StatusBadge
            tone={
              forensic.auditOpinion === "UNQUALIFIED"
                ? "up"
                : forensic.auditOpinion === "EMPHASIS_OF_MATTER"
                ? "amber"
                : "down"
            }
          >
            {forensic.auditOpinion.replace(/_/g, " ")}
          </StatusBadge>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between font-mono text-xs tabular-nums">
            <span className="text-[var(--fg-300)]">Beneish M-Score</span>
            <span
              className={
                manipRisk
                  ? "font-semibold text-[var(--delta-down)]"
                  : watchZone
                  ? "font-semibold text-[var(--status-amber)]"
                  : "font-semibold text-[var(--delta-up)]"
              }
            >
              {forensic.beneishMScore.toFixed(2)} ({manipRisk ? "High Risk" : watchZone ? "Watch" : "Clean"})
            </span>
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-300)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${mPct}%`,
                background: manipRisk
                  ? "var(--delta-down)"
                  : watchZone
                  ? "var(--status-amber)"
                  : "var(--delta-up)",
              }}
            />
            <span
              title="Safe threshold (-2.22)"
              className="absolute top-0 h-full w-0.5 bg-[var(--fg-200)]"
              style={{ left: `${thresholdPct}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-[10px] text-[var(--fg-300)]">
            <span>-3.50 (Conservative)</span>
            <span>-2.22 Cutoff</span>
            <span>-0.50 (Elevated)</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-100)] pt-4 font-mono tabular-nums">
          <div>
            <div className="text-[10px] uppercase text-[var(--fg-300)]">Piotroski F-Score</div>
            <div className="mt-1 text-lg font-semibold text-[var(--fg-200)]">
              {forensic.piotroskiFScore} / 9
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[var(--fg-300)]">OCF / Net Income</div>
            <div
              className={`mt-1 text-lg font-semibold ${
                forensic.cashConversionRatio >= 1
                  ? "text-[var(--delta-up)]"
                  : forensic.cashConversionRatio < 0
                  ? "text-[var(--delta-down)]"
                  : "text-[var(--status-amber)]"
              }`}
            >
              {forensic.cashConversionRatio.toFixed(2)}×
            </div>
          </div>
        </div>
      </div>

      {/* Shareholding & Ownership Structure */}
      <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[var(--fg-200)]">Ownership & Float Mix</h3>
            <p className="mt-1 text-xs text-[var(--fg-300)]">
              Free-float liquidity monitor critical for DSE price-discovery integrity.
            </p>
          </div>
          {forensic.sponsorHoldingPct >= 90 ? (
            <StatusBadge tone="amber">Low Float</StatusBadge>
          ) : null}
        </div>

        <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full border border-[var(--border-100)]">
          <div style={{ width: `${forensic.sponsorHoldingPct}%`, background: "var(--accent-100)" }} title="Sponsor/Director" />
          <div style={{ width: `${forensic.institutionalHoldingPct}%`, background: "var(--status-blue)" }} title="Institutional" />
          <div style={{ width: `${forensic.foreignHoldingPct}%`, background: "var(--delta-up)" }} title="Foreign" />
          <div style={{ width: `${forensic.publicHoldingPct}%`, background: "var(--fg-300)" }} title="Public" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums sm:grid-cols-4">
          {[
            { label: "Sponsor", val: forensic.sponsorHoldingPct, color: "var(--accent-100)" },
            { label: "Institutional", val: forensic.institutionalHoldingPct, color: "var(--status-blue)" },
            { label: "Foreign", val: forensic.foreignHoldingPct, color: "var(--delta-up)" },
            { label: "Public", val: forensic.publicHoldingPct, color: "var(--fg-300)" },
          ].map((h) => (
            <div key={h.label} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-200)] p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] text-[var(--fg-300)]">
                <span className="h-2 w-2 rounded-full" style={{ background: h.color }} />
                {h.label}
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--fg-200)]">{h.val.toFixed(1)}%</div>
            </div>
          ))}
        </div>

        {/* 5Y EPS vs NOCFPS Mini Bars */}
        <div className="mt-5 border-t border-[var(--border-100)] pt-4">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase text-[var(--fg-300)]">
            <span>EPS vs. Operating Cash Flow / Share</span>
            <span className="flex items-center gap-2">
              <span className="text-[var(--fg-100)]">■ EPS</span>
              <span className="text-[var(--delta-up)]">■ NOCFPS</span>
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 items-end h-16">
            {financials.map((f) => {
              const epsH = Math.max(8, Math.round((Math.abs(f.eps) / maxEpsOcf) * 100));
              const ocfH = Math.max(8, Math.round((Math.abs(f.nocfps) / maxEpsOcf) * 100));
              return (
                <div key={f.year} className="flex flex-col items-center gap-1 h-full justify-end">
                  <div className="flex items-end gap-1 h-11 w-full justify-center">
                    <div
                      className="w-2.5 rounded-t-[2px]"
                      style={{ height: `${epsH}%`, background: f.eps >= 0 ? "var(--fg-200)" : "var(--delta-down)" }}
                      title={`${f.year} EPS: ৳${f.eps}`}
                    />
                    <div
                      className="w-2.5 rounded-t-[2px]"
                      style={{ height: `${ocfH}%`, background: f.nocfps >= 0 ? "var(--delta-up)" : "var(--delta-down)" }}
                      title={`${f.year} NOCFPS: ৳${f.nocfps}`}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-[var(--fg-300)]">{f.year}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Red / Green Flags */}
      <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 lg:col-span-2">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--delta-down)]">
              <AlertTriangle className="h-4 w-4" />
              Automated Forensic Flags ({forensic.redFlags.length})
            </div>
            {forensic.redFlags.length === 0 ? (
              <p className="text-xs text-[var(--fg-300)]">
                No material accounting, liquidity, or Z-category flags triggered in latest audited filings.
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-[var(--fg-100)]">
                {forensic.redFlags.map((flag) => (
                  <li key={flag} className="flex items-start gap-2 rounded-sm border border-[var(--delta-down)]/25 bg-[var(--delta-down)]/5 p-2.5">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[var(--delta-down)] mt-0.5" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--delta-up)]">
              <CheckCircle2 className="h-4 w-4" />
              Quality & Governance Strengths ({forensic.greenFlags.length})
            </div>
            {forensic.greenFlags.length === 0 ? (
              <p className="text-xs text-[var(--fg-300)]">
                No institutional quality flags triggered for this ticker.
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-[var(--fg-100)]">
                {forensic.greenFlags.map((flag) => (
                  <li key={flag} className="flex items-start gap-2 rounded-sm border border-[var(--delta-up)]/25 bg-[var(--delta-up)]/5 p-2.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--delta-up)] mt-0.5" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {bankMetrics ? (
          <div className="mt-6 border-t border-[var(--border-100)] pt-5">
            <h4 className="mb-3 text-sm font-semibold text-[var(--fg-200)]">
              Bangladesh Bank CAMELS Solvency & Asset Quality
            </h4>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 font-mono tabular-nums">
              {[
                { label: "NPL Ratio", value: `${bankMetrics.nplPct}%`, tone: bankMetrics.nplPct <= 5 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]" },
                { label: "CAR (Min 10%)", value: `${bankMetrics.carPct}%`, tone: bankMetrics.carPct >= 10 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]" },
                { label: "CASA Mix", value: `${bankMetrics.casaPct}%`, tone: "text-[var(--fg-200)]" },
                { label: "LDR", value: `${bankMetrics.ldrPct}%`, tone: "text-[var(--fg-200)]" },
                { label: "NIM", value: `${bankMetrics.netInterestMarginPct}%`, tone: "text-[var(--fg-200)]" },
                { label: "Cost / Income", value: `${bankMetrics.costToIncomePct}%`, tone: "text-[var(--fg-200)]" },
              ].map((m) => (
                <div key={m.label} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-200)] p-3">
                  <div className="text-[10px] text-[var(--fg-300)]">{m.label}</div>
                  <div className={`mt-1 text-base font-semibold ${m.tone}`}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
