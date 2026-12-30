"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy } from "lucide-react";
import { ButtonLink, PillTabs } from "@/components/cf/primitives";
import type { DseSecurity } from "@/lib/types";
import { formatPct } from "@/lib/utils";

export function LiveTickerTape({ securities }: { securities: DseSecurity[] }) {
  const doubled = [...securities.slice(0, 14), ...securities.slice(0, 14)];
  return (
    <div className="w-full overflow-hidden border-y border-dashed border-[var(--border-100)] bg-[var(--bg-200)] py-2.5">
      <div className="cf-marquee-track gap-6 px-4 font-mono text-xs tabular-nums">
        {doubled.map((sec, idx) => (
          <Link
            key={`${sec.ticker}-${idx}`}
            href={`/company/${sec.ticker}`}
            className="inline-flex shrink-0 items-center gap-2 text-[var(--fg-100)] hover:text-[var(--accent-100)]"
          >
            <span className="font-semibold text-[var(--fg-200)]">{sec.ticker}</span>
            <span>৳{sec.ltp.toFixed(1)}</span>
            <span className={sec.changePct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}>
              {formatPct(sec.changePct)}
            </span>
            <span className="text-[var(--border-200)]">|</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

const API_SNIPPETS = {
  quotes: {
    label: "Quotes",
    command: `curl -s "https://shongket.vercel.app/api/v1/quotes?sector=Bank"`,
    output: `{
  "meta": { "source": "cached_snapshot", "isDelayed": true, "count": 3 },
  "quotes": [
    { "ticker": "BRACBANK", "ltp": 54.6, "changePct": 2.25, "peRatio": 7.36, "beneishMScore": -2.51 },
    { "ticker": "CITYBANK", "ltp": 23.4, "changePct": 1.74, "peRatio": 4.01, "beneishMScore": -2.38 }
  ]
}`,
  },
  fundamentals: {
    label: "Fundamentals",
    command: `curl -s "https://shongket.vercel.app/api/v1/fundamentals/SQURPHARMA"`,
    output: `{
  "ticker": "SQURPHARMA",
  "forensic": {
    "beneishMScore": -2.68,
    "piotroskiFScore": 8,
    "auditOpinion": "UNQUALIFIED",
    "cashConversionRatio": 1.11
  }
}`,
  },
  blocks: {
    label: "Block Trades",
    command: `curl -s "https://shongket.vercel.app/api/v1/block-trades"`,
    output: `{
  "thresholdNote": "DSE block market transactions >= Tk 5 lakh",
  "blockTrades": [
    { "ticker": "BRACBANK", "vwapPrice": 55.8, "publicLtp": 54.6, "premiumDiscountPct": 2.2, "valueLakh": 457.56 }
  ]
}`,
  },
};

export function DeveloperCodeShowcase() {
  const [tab, setTab] = useState<keyof typeof API_SNIPPETS>("quotes");
  const [copied, setCopied] = useState(false);
  const current = API_SNIPPETS[tab];

  const handleCopy = () => {
    void navigator.clipboard?.writeText(current.command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="lg:col-span-7 overflow-hidden rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-100)] px-4 py-2.5">
          <PillTabs
            compact
            value={tab}
            onChange={setTab}
            options={[
              { value: "quotes", label: "Quotes" },
              { value: "fundamentals", label: "Forensic" },
              { value: "blocks", label: "Block Flow" },
            ]}
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-100)] px-3 py-1 font-mono text-[11px] text-[var(--fg-300)] hover:text-[var(--fg-100)] cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3 text-[var(--delta-up)]" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied" : "Copy cURL"}
          </button>
        </div>
        <div className="p-4 sm:p-5 font-mono text-xs leading-relaxed">
          <div className="text-[var(--accent-100)] break-all">$ {current.command}</div>
          <pre className="mt-4 overflow-x-auto text-[var(--fg-100)] opacity-90">
            <code>{current.output}</code>
          </pre>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-3">
        {[
          {
            key: "quotes" as const,
            title: "Normalized DSE Market & Forensic API",
            desc: "Drop brittle HTML scrapers. Consume clean JSON with CORS, Bearer key auth, and sliding-window rate limits.",
          },
          {
            key: "fundamentals" as const,
            title: "AI-Structured Filing Schema",
            desc: "Beneish M-Scores, Piotroski F-Scores, audit opinions, and 5-year cash-conversion metrics delivered per ticker.",
          },
          {
            key: "blocks" as const,
            title: "Institutional Block Flow Feed",
            desc: "Track Tk 5 lakh+ block crosses and compute VWAP premium/discount flags against public LTP instantly.",
          },
        ].map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-sm border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? "border-[var(--border-200)] border-l-[3px] border-l-[var(--accent-100)] bg-[var(--bg-300)]"
                  : "border-[var(--border-100)] bg-[var(--bg-content)] hover:border-[var(--border-200)]"
              }`}
            >
              <div className="text-sm font-medium text-[var(--fg-200)]">{item.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-300)]">{item.desc}</p>
            </button>
          );
        })}

        <ButtonLink href="/developers" variant="secondary" className="self-start mt-1">
          Open Interactive API Sandbox
          <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>
    </div>
  );
}
