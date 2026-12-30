"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import { Button, GuideRail, StatusBadge } from "@/components/cf/primitives";

const ENDPOINTS = [
  { method: "GET", path: "/api/v1/quotes?sector=Bank", scope: "quotes:read", desc: "Normalized quotes, valuation & Beneish M-Scores." },
  { method: "GET", path: "/api/v1/fundamentals/SQURPHARMA", scope: "fundamentals:read", desc: "5Y standardized statements, forensic & Bank CAMELS." },
  { method: "GET", path: "/api/v1/disclosures", scope: "disclosures:read", desc: "Categorized EN/বাংলা PSI disclosures." },
  { method: "GET", path: "/api/v1/block-trades", scope: "blocks:read", desc: "Tk 5L+ block crosses & VWAP spreads." },
  { method: "GET", path: "/api/health", scope: "public", desc: "Database adapter, RLS status & DSE feed health." },
];

export default function DevelopersPage() {
  const [selectedPath, setSelectedPath] = useState(ENDPOINTS[0].path);
  const [responseText, setResponseText] = useState<string>("// Click “Send Request” to call the live endpoint.");
  const [statusMeta, setStatusMeta] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const runRequest = async () => {
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch(selectedPath);
      const elapsed = Math.round(performance.now() - t0);
      const rlRem = res.headers.get("x-ratelimit-remaining");
      setStatusMeta(`HTTP ${res.status} · ${elapsed}ms${rlRem ? ` · RateLimit-Remaining: ${rlRem}` : ""}`);
      const json = await res.json();
      setResponseText(JSON.stringify(json, null, 2));
    } catch (err) {
      setStatusMeta("Network Error");
      setResponseText(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <GuideRail className="py-12" showBottomBorder={false}>
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          B2B Data API & Live Sandbox
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-300)]">
          Authenticate with an organization API key (<code className="font-mono text-xs text-[var(--fg-100)]">Authorization: Bearer shk_live_…</code>) managed inside <code className="font-mono text-xs">/terminal/api-keys</code>, or test endpoints directly via our rate-limited public sandbox below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2.5">
          {ENDPOINTS.map((ep) => {
            const active = selectedPath === ep.path;
            return (
              <button
                key={ep.path}
                type="button"
                onClick={() => setSelectedPath(ep.path)}
                className={`w-full rounded-sm border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--border-200)] border-l-[3px] border-l-[var(--accent-100)] bg-[var(--bg-300)]"
                    : "border-[var(--border-100)] bg-[var(--bg-content)] hover:border-[var(--border-200)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="font-semibold text-[var(--delta-up)]">{ep.method}</span>
                  <StatusBadge tone="neutral">{ep.scope}</StatusBadge>
                </div>
                <div className="mt-1.5 font-mono text-xs text-[var(--fg-200)] break-all">{ep.path}</div>
                <p className="mt-1 text-xs text-[var(--fg-300)]">{ep.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 overflow-hidden rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-100)] px-4 py-3">
            <div className="font-mono text-xs text-[var(--fg-100)] truncate">{selectedPath}</div>
            <Button size="sm" variant="primary" onClick={runRequest} disabled={loading}>
              <Play className="h-3.5 w-3.5" />
              {loading ? "Calling…" : "Send Request"}
            </Button>
          </div>
          {statusMeta ? (
            <div className="border-b border-[var(--border-100)] bg-[var(--bg-200)] px-4 py-1.5 font-mono text-[11px] text-[var(--delta-up)]">
              {statusMeta}
            </div>
          ) : null}
          <pre className="max-h-[480px] flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-[var(--fg-100)]">
            <code>{responseText}</code>
          </pre>
        </div>
      </div>
    </GuideRail>
  );
}
