"use client";

import React, { useMemo, useState } from "react";
import { PillTabs } from "@/components/cf/primitives";
import type { CorporateActionItem, PriceSeriesPoint } from "@/lib/types";
import { formatPct } from "@/lib/utils";

type ReturnMode = "total" | "bonus" | "raw" | "usd";
type Timeframe = "1Y" | "2Y" | "3Y";

export function TotalReturnChart({
  ticker,
  history,
  corporateActions,
}: {
  ticker: string;
  history: PriceSeriesPoint[];
  corporateActions: CorporateActionItem[];
}) {
  const [mode, setMode] = useState<ReturnMode>("total");
  const [timeframe, setTimeframe] = useState<Timeframe>("3Y");
  const [showDsex, setShowDsex] = useState(true);
  const [showTbill, setShowTbill] = useState(true);
  const [showSanchay, setShowSanchay] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const sliced = useMemo(() => {
    const count = timeframe === "1Y" ? 12 : timeframe === "2Y" ? 24 : history.length;
    return history.slice(-count);
  }, [history, timeframe]);

  const normalized = useMemo(() => {
    if (sliced.length === 0) return [];
    const base = sliced[0];
    const getVal = (pt: PriceSeriesPoint) => {
      if (mode === "raw") return pt.rawClose;
      if (mode === "bonus") return pt.bonusAdjClose;
      if (mode === "usd") return pt.usdRealIndex;
      return pt.totalReturnIndex;
    };
    const bStock = getVal(base) || 1;
    const bDsex = base.dsexIndex || 1;
    const bTbill = base.tbillIndex || 1;
    const bSanchay = base.sanchaypatraIndex || 1;

    return sliced.map((pt) => ({
      date: pt.date,
      primary: (getVal(pt) / bStock) * 100 - 100,
      dsex: (pt.dsexIndex / bDsex) * 100 - 100,
      tbill: (pt.tbillIndex / bTbill) * 100 - 100,
      sanchay: (pt.sanchaypatraIndex / bSanchay) * 100 - 100,
    }));
  }, [sliced, mode]);

  const width = 760;
  const height = 280;
  const pad = { top: 20, right: 20, bottom: 28, left: 48 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const { minVal, maxVal } = useMemo(() => {
    const vals: number[] = [];
    for (const p of normalized) {
      vals.push(p.primary);
      if (showDsex) vals.push(p.dsex);
      if (showTbill) vals.push(p.tbill);
      if (showSanchay) vals.push(p.sanchay);
    }
    const min = Math.min(...vals, -5);
    const max = Math.max(...vals, 5);
    const margin = (max - min) * 0.12;
    return { minVal: min - margin, maxVal: max + margin };
  }, [normalized, showDsex, showTbill, showSanchay]);

  const xOf = (idx: number) =>
    pad.left + (normalized.length > 1 ? (idx / (normalized.length - 1)) * innerW : 0);
  const yOf = (val: number) =>
    pad.top + ((maxVal - val) / Math.max(maxVal - minVal, 1)) * innerH;

  const makePath = (getter: (p: (typeof normalized)[number]) => number) =>
    normalized
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${xOf(idx).toFixed(1)},${yOf(getter(p)).toFixed(1)}`)
      .join(" ");

  const primaryLine = makePath((p) => p.primary);
  const primaryArea =
    normalized.length > 1
      ? `${primaryLine} L${xOf(normalized.length - 1).toFixed(1)},${(height - pad.bottom).toFixed(1)} L${xOf(0).toFixed(1)},${(height - pad.bottom).toFixed(1)} Z`
      : "";

  const activePoint = hoverIdx !== null ? normalized[hoverIdx] : normalized[normalized.length - 1];
  const zeroY = yOf(0);
  const gradId = `tvAreaGrad_${ticker}`;

  return (
    <div className="rounded-lg border border-[var(--border-100)] bg-[var(--bg-content)] p-4 sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <PillTabs<ReturnMode>
          compact
          value={mode}
          onChange={setMode}
          options={[
            { value: "total", label: "Total Return" },
            { value: "bonus", label: "Bonus-Adj" },
            { value: "raw", label: "Raw Price" },
            { value: "usd", label: "USD Real (NRB)" },
          ]}
        />
        <PillTabs<Timeframe>
          compact
          value={timeframe}
          onChange={setTimeframe}
          options={[
            { value: "1Y", label: "1Y" },
            { value: "2Y", label: "2Y" },
            { value: "3Y", label: "3Y" },
          ]}
        />
      </div>

      {/* Benchmark Toggles + Readout */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-100)] py-2.5 font-mono text-xs tabular-nums">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDsex((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 cursor-pointer ${
              showDsex
                ? "border-[var(--fg-300)]/60 bg-[var(--bg-300)] text-[var(--fg-100)]"
                : "border-[var(--border-100)] text-[var(--fg-300)]"
            }`}
          >
            <span className="h-1.5 w-3 rounded-full bg-current" />
            DSEX
          </button>
          <button
            type="button"
            onClick={() => setShowTbill((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 cursor-pointer ${
              showTbill
                ? "border-[var(--status-amber)]/50 bg-[var(--status-amber)]/10 text-[var(--status-amber)]"
                : "border-[var(--border-100)] text-[var(--fg-300)]"
            }`}
          >
            <span className="h-1.5 w-3 rounded-full bg-current" />
            364d T-Bill
          </button>
          <button
            type="button"
            onClick={() => setShowSanchay((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 cursor-pointer ${
              showSanchay
                ? "border-[var(--delta-up)]/50 bg-[var(--delta-up)]/10 text-[var(--delta-up)]"
                : "border-[var(--border-100)] text-[var(--fg-300)]"
            }`}
          >
            <span className="h-1.5 w-3 rounded-full bg-current" />
            Sanchaypatra
          </button>
        </div>

        {activePoint ? (
          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="text-[var(--fg-300)]">{activePoint.date}</span>
            <span className="text-[var(--accent-200)] font-semibold">
              {ticker}: {formatPct(activePoint.primary)}
            </span>
            {showDsex ? (
              <span className="text-[var(--fg-100)]">DSEX: {formatPct(activePoint.dsex)}</span>
            ) : null}
            {showTbill ? (
              <span className="text-[var(--status-amber)]">T-Bill: {formatPct(activePoint.tbill)}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* TradingView-style Area + Benchmark Line Chart */}
      <div className="mt-3 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[245px] sm:h-[280px] w-full min-w-[480px] select-none"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * width - pad.left;
            const ratio = Math.min(1, Math.max(0, relX / innerW));
            setHoverIdx(Math.round(ratio * (normalized.length - 1)));
          }}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2962ff" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2962ff" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = maxVal - (maxVal - minVal) * t;
            const y = pad.top + innerH * t;
            return (
              <g key={t}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  stroke="var(--border-100)"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--fg-300)"
                  fontSize="10"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                >
                  {val > 0 ? `+${val.toFixed(0)}%` : `${val.toFixed(0)}%`}
                </text>
              </g>
            );
          })}

          {zeroY >= pad.top && zeroY <= height - pad.bottom ? (
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={zeroY}
              y2={zeroY}
              stroke="var(--border-200)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          ) : null}

          {primaryArea ? <path d={primaryArea} fill={`url(#${gradId})`} /> : null}

          {showDsex ? (
            <path
              d={makePath((p) => p.dsex)}
              fill="none"
              stroke="var(--fg-300)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              opacity="0.9"
            />
          ) : null}

          {showTbill ? (
            <path
              d={makePath((p) => p.tbill)}
              fill="none"
              stroke="var(--status-amber)"
              strokeWidth="1.5"
              opacity="0.85"
            />
          ) : null}

          {showSanchay ? (
            <path
              d={makePath((p) => p.sanchay)}
              fill="none"
              stroke="var(--delta-up)"
              strokeWidth="1.5"
              opacity="0.85"
            />
          ) : null}

          <path
            d={primaryLine}
            fill="none"
            stroke="#2962ff"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />

          {hoverIdx !== null && normalized[hoverIdx] ? (
            <g>
              <line
                x1={xOf(hoverIdx)}
                x2={xOf(hoverIdx)}
                y1={pad.top}
                y2={height - pad.bottom}
                stroke="var(--border-200)"
                strokeDasharray="2 3"
              />
              <circle
                cx={xOf(hoverIdx)}
                cy={yOf(normalized[hoverIdx].primary)}
                r="4.5"
                fill="#2962ff"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          ) : null}

          {[0, Math.floor(normalized.length / 2), normalized.length - 1].map((idx) => {
            const pt = normalized[idx];
            if (!pt) return null;
            return (
              <text
                key={idx}
                x={xOf(idx)}
                y={height - 8}
                textAnchor={idx === 0 ? "start" : idx === normalized.length - 1 ? "end" : "middle"}
                fill="var(--fg-300)"
                fontSize="10"
                fontFamily="var(--font-jetbrains-mono), monospace"
              >
                {pt.date.slice(0, 7)}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Corporate Action Strip */}
      <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--border-100)] pt-3">
        {corporateActions.slice(0, 4).map((ca) => (
          <span
            key={ca.id}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-100)] bg-[var(--bg-200)] px-2.5 py-1 font-mono text-[10px] text-[var(--fg-300)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-100)]" />
            <span className="text-[var(--fg-100)]">{ca.date}</span>
            <span>{ca.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
