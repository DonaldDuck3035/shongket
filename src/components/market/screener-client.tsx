"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { Button, StatusBadge } from "@/components/cf/primitives";
import type { DseSecurity } from "@/lib/types";
import { formatPct } from "@/lib/utils";

type SortField = "marketCapCr" | "peRatio" | "dividendYieldPct" | "roePct" | "beneishMScore" | "changePct";

export function ScreenerClient({ securities }: { securities: DseSecurity[] }) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [auditFilter, setAuditFilter] = useState("ALL");
  const [maxPe, setMaxPe] = useState<string>("");
  const [minYield, setMinYield] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortField>("marketCapCr");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sectors = useMemo(
    () => ["ALL", ...Array.from(new Set(securities.map((s) => s.sector)))],
    [securities]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = securities.filter((s) => {
      if (q && !s.ticker.toLowerCase().includes(q) && !s.name.toLowerCase().includes(q)) {
        return false;
      }
      if (sector !== "ALL" && s.sector !== sector) return false;
      if (category !== "ALL" && s.category !== category) return false;
      if (auditFilter === "CLEAN" && s.forensic.auditOpinion !== "UNQUALIFIED") return false;
      if (auditFilter === "FLAGGED" && s.forensic.auditOpinion === "UNQUALIFIED") return false;
      if (maxPe && (s.peRatio === null || s.peRatio > Number(maxPe))) return false;
      if (minYield && s.dividendYieldPct < Number(minYield)) return false;
      return true;
    });

    list.sort((a, b) => {
      const valOf = (item: DseSecurity): number => {
        if (sortBy === "beneishMScore") return item.forensic.beneishMScore;
        if (sortBy === "peRatio") return item.peRatio ?? 9999;
        return item[sortBy] as number;
      };
      return sortDir === "desc" ? valOf(b) - valOf(a) : valOf(a) - valOf(b);
    });
    return list;
  }, [securities, query, sector, category, auditFilter, maxPe, minYield, sortBy, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
  };

  const exportCsv = () => {
    const header = "Ticker,Name,Sector,Category,LTP,Change%,P/E,P/B,DivYield%,ROE%,BeneishM,PiotroskiF,Audit\n";
    const rows = filtered
      .map(
        (s) =>
          `${s.ticker},"${s.name}",${s.sector},${s.category},${s.ltp},${s.changePct},${s.peRatio ?? ""},${s.pbRatio},${s.dividendYieldPct},${s.roePct},${s.forensic.beneishMScore},${s.forensic.piotroskiFScore},${s.forensic.auditOpinion}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shongket-dse-screener.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="grid grid-cols-1 gap-3 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="relative lg:col-span-2 flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-[var(--fg-300)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter ticker or company name…"
            className="h-10 w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] pl-9 pr-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
          />
        </label>
        <select
          value={sector}
          onChange={(e) => setSector(e.target.value)}
          className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
        >
          {sectors.map((sec) => (
            <option key={sec} value={sec}>{sec === "ALL" ? "All Sectors" : sec}</option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
        >
          <option value="ALL">All Categories</option>
          <option value="A">Category A</option>
          <option value="B">Category B</option>
          <option value="Z">Category Z (Risk)</option>
        </select>
        <select
          value={auditFilter}
          onChange={(e) => setAuditFilter(e.target.value)}
          className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
        >
          <option value="ALL">All Audit Opinions</option>
          <option value="CLEAN">Unqualified Only</option>
          <option value="FLAGGED">Emphasis / Qualified</option>
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            value={maxPe}
            onChange={(e) => setMaxPe(e.target.value)}
            placeholder="Max P/E"
            className="h-10 w-1/2 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-2.5 text-xs font-mono text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
          />
          <input
            type="number"
            min="0"
            value={minYield}
            onChange={(e) => setMinYield(e.target.value)}
            placeholder="Min Div%"
            className="h-10 w-1/2 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-2.5 text-xs font-mono text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[var(--fg-300)]">
          Showing <strong className="text-[var(--fg-100)]">{filtered.length}</strong> of {securities.length} DSE securities
        </span>
        <Button variant="secondary" size="sm" onClick={exportCsv}>
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </Button>
      </div>

      {/* Table with sticky left column */}
      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <table className="w-full min-w-[920px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] bg-[var(--bg-content)] text-[10px] uppercase tracking-wider text-[var(--fg-300)]">
              <th className="sticky-col bg-[var(--bg-content)] py-3 px-4">Ticker</th>
              <th className="py-3 px-3">Cat</th>
              <th className="py-3 px-3">LTP</th>
              <th className="py-3 px-3 cursor-pointer hover:text-[var(--accent-100)]" onClick={() => toggleSort("changePct")}>Chg%</th>
              <th className="py-3 px-3 cursor-pointer hover:text-[var(--accent-100)]" onClick={() => toggleSort("marketCapCr")}>MCap (Cr)</th>
              <th className="py-3 px-3 cursor-pointer hover:text-[var(--accent-100)]" onClick={() => toggleSort("peRatio")}>P/E</th>
              <th className="py-3 px-3">P/B</th>
              <th className="py-3 px-3 cursor-pointer hover:text-[var(--accent-100)]" onClick={() => toggleSort("dividendYieldPct")}>Yield</th>
              <th className="py-3 px-3 cursor-pointer hover:text-[var(--accent-100)]" onClick={() => toggleSort("roePct")}>ROE</th>
              <th className="py-3 px-3">OCF/EPS</th>
              <th className="py-3 px-3 cursor-pointer hover:text-[var(--accent-100)]" onClick={() => toggleSort("beneishMScore")}>M-Score</th>
              <th className="py-3 px-4 text-right">Audit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={12} className="py-12 text-center font-sans text-sm text-[var(--fg-300)]">
                  No securities match your active filters. Try clearing Max P/E or switching Audit Opinion.
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.ticker} className="hover:bg-[var(--bg-300)] transition-colors">
                  <td className="sticky-col py-3 px-4">
                    <Link href={`/company/${s.ticker}`} className="font-semibold text-[var(--fg-200)] hover:text-[var(--accent-100)]">
                      {s.ticker}
                    </Link>
                    <div className="font-sans text-[10px] text-[var(--fg-300)] max-w-[160px] truncate">{s.sector}</div>
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge tone={s.category === "A" ? "up" : s.category === "Z" ? "down" : "amber"}>
                      {s.category}
                    </StatusBadge>
                  </td>
                  <td className="py-3 px-3 text-[var(--fg-200)]">৳{s.ltp.toFixed(2)}</td>
                  <td className={`py-3 px-3 font-medium ${s.changePct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
                    {formatPct(s.changePct)}
                  </td>
                  <td className="py-3 px-3">{s.marketCapCr.toLocaleString("en-IN")}</td>
                  <td className="py-3 px-3">{s.peRatio !== null ? `${s.peRatio}×` : "Neg"}</td>
                  <td className="py-3 px-3">{s.pbRatio}×</td>
                  <td className="py-3 px-3">{s.dividendYieldPct.toFixed(1)}%</td>
                  <td className="py-3 px-3">{s.roePct.toFixed(1)}%</td>
                  <td className={`py-3 px-3 ${s.forensic.cashConversionRatio >= 1 ? "text-[var(--delta-up)]" : s.forensic.cashConversionRatio < 0 ? "text-[var(--delta-down)]" : "text-[var(--fg-300)]"}`}>
                    {s.forensic.cashConversionRatio.toFixed(2)}×
                  </td>
                  <td className={`py-3 px-3 ${s.forensic.beneishMScore > -1.78 ? "text-[var(--delta-down)] font-semibold" : "text-[var(--fg-100)]"}`}>
                    {s.forensic.beneishMScore.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <StatusBadge tone={s.forensic.auditOpinion === "UNQUALIFIED" ? "up" : s.forensic.auditOpinion === "QUALIFIED" ? "down" : "amber"}>
                      {s.forensic.auditOpinion === "UNQUALIFIED" ? "Clean" : s.forensic.auditOpinion === "QUALIFIED" ? "Qualified" : "EoM"}
                    </StatusBadge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
