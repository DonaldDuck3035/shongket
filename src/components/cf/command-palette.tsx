"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BarChart3, Bell, Building2, FileText, Layers, Search, ShieldCheck, X } from "lucide-react";

interface QuickItem {
  id: string;
  label: string;
  sublabel: string;
  href: string;
  group: "Ticker" | "Workspace" | "Module";
}

const DEFAULT_COMMANDS: QuickItem[] = [
  { id: "m_markets", label: "Markets Overview & 3D Sector Topology", sublabel: "DSEX, DS30, Macro Yields, Session Clock", href: "/markets", group: "Module" },
  { id: "m_screener", label: "Multi-Factor DSE Screener", sublabel: "Filter by P/E, Cash Conversion, Beneish M-Score, NPL", href: "/screener", group: "Module" },
  { id: "m_psi", label: "Structured PSI Disclosures (EDGAR for DSE)", sublabel: "EN / বাংলা corporate filings & audit notices", href: "/disclosures", group: "Module" },
  { id: "m_blocks", label: "Block Market Scanner (Tk 5 Lakh+)", sublabel: "Institutional premium/discount crosses", href: "/block-trades", group: "Module" },
  { id: "m_compare", label: "Peer & Bank CAMELS Comparison Matrix", sublabel: "Compare up to 4 tickers side by side", href: "/compare", group: "Module" },
  { id: "m_dev", label: "B2B REST API & Live Sandbox", sublabel: "Normalized DSE JSON endpoints & CORS", href: "/developers", group: "Module" },
  { id: "w_term", label: "Terminal Command Center", sublabel: "Authenticated workspace overview", href: "/terminal", group: "Workspace" },
  { id: "w_port", label: "BO Portfolio & CSV Importer", sublabel: "FIFO cost basis + bonus dilution", href: "/terminal/portfolio", group: "Workspace" },
  { id: "w_tax", label: "2026–27 NBR Tax Center", sublabel: "Tk 50L CGT exemption + 15%/25% dividend WHT", href: "/terminal/tax", group: "Workspace" },
  { id: "w_alerts", label: "Event & Price Alert Rules", sublabel: "In-app, Email, Web Push & Telegram dispatch", href: "/terminal/alerts", group: "Workspace" },
  { id: "w_bill", label: "Billing, bKash / Stripe & Webhooks", sublabel: "Test/Live modes, proration, refunds", href: "/terminal/billing", group: "Workspace" },
  { id: "t_squr", label: "SQURPHARMA", sublabel: "Square Pharmaceuticals PLC · Pharma · Cat A", href: "/company/SQURPHARMA", group: "Ticker" },
  { id: "t_brac", label: "BRACBANK", sublabel: "BRAC Bank PLC · Bank · NPL 2.8% · Cat A", href: "/company/BRACBANK", group: "Ticker" },
  { id: "t_gp", label: "GP", sublabel: "Grameenphone Ltd. · Telecom · Cat A", href: "/company/GP", group: "Ticker" },
  { id: "t_bat", label: "BATBC", sublabel: "British American Tobacco BD · Food & Allied", href: "/company/BATBC", group: "Ticker" },
  { id: "t_ren", label: "RENATA", sublabel: "Renata PLC · Pharma · Cat A", href: "/company/RENATA", group: "Ticker" },
  { id: "t_bxp", label: "BXPHARMA", sublabel: "Beximco Pharmaceuticals Ltd. · Dual AIM", href: "/company/BXPHARMA", group: "Ticker" },
  { id: "t_envoy", label: "ENVOYTEX", sublabel: "Envoy Textiles PLC · LEED Platinum Denim", href: "/company/ENVOYTEX", group: "Ticker" },
  { id: "t_walton", label: "WALTONHIL", sublabel: "Walton Hi-Tech Industries PLC · Spot Market", href: "/company/WALTONHIL", group: "Ticker" },
  { id: "t_city", label: "CITYBANK", sublabel: "The City Bank PLC · Bank · Cat A", href: "/company/CITYBANK", group: "Ticker" },
  { id: "t_ibl", label: "ISLAMIBANK", sublabel: "Islami Bank BD · Qualified Audit Watch", href: "/company/ISLAMIBANK", group: "Ticker" },
  { id: "t_bex", label: "BEXIMCO", sublabel: "Bangladesh Export Import Co. · Cat Z Forensic", href: "/company/BEXIMCO", group: "Ticker" },
  { id: "t_mf", label: "1STPRIMFMF", sublabel: "Prime Finance First MF · NAV Premium Watch", href: "/company/1STPRIMFMF", group: "Ticker" },
  { id: "t_marico", label: "MARICO", sublabel: "Marico Bangladesh Ltd. · Piotroski 9/9", href: "/company/MARICO", group: "Ticker" },
  { id: "t_berger", label: "BERGERPBL", sublabel: "Berger Paints Bangladesh Ltd. · Cat A", href: "/company/BERGERPBL", group: "Ticker" },
  { id: "t_lhbl", label: "LHBL", sublabel: "LafargeHolcim Bangladesh PLC · Cement", href: "/company/LHBL", group: "Ticker" },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => {
      setQuery("");
      setActiveIndex(0);
      inputRef.current?.focus();
    }, 0);
    return () => clearTimeout(id);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEFAULT_COMMANDS;
    return DEFAULT_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.sublabel.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === "Enter" && results[activeIndex]) {
        e.preventDefault();
        router.push(results[activeIndex].href);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, activeIndex, onClose, router]);

  if (!open) return null;

  const iconFor = (group: QuickItem["group"]) => {
    if (group === "Ticker") return <Building2 className="h-4 w-4 text-[var(--accent-100)]" />;
    if (group === "Workspace") return <ShieldCheck className="h-4 w-4 text-[var(--delta-up)]" />;
    return <BarChart3 className="h-4 w-4 text-[var(--status-blue)]" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-sm border border-[var(--border-200)] bg-[var(--bg-content)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-100)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--fg-300)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to DSE ticker, screener, PSI filing, or tax tool…"
            className="w-full bg-transparent text-sm text-[var(--fg-200)] placeholder:text-[var(--fg-300)] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-full p-1 text-[var(--fg-300)] hover:bg-[var(--bg-300)] hover:text-[var(--fg-200)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-[360px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-[var(--fg-300)]">
              No matches for “{query}”. Try SQURPHARMA, BRACBANK, or Tax Center.
            </li>
          ) : (
            results.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      router.push(item.href);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-sm px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      active ? "bg-[var(--bg-300)] text-[var(--fg-200)]" : "text-[var(--fg-100)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="shrink-0">{iconFor(item.group)}</span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{item.label}</div>
                        <div className="truncate font-mono text-[11px] text-[var(--fg-300)]">
                          {item.sublabel}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-full border border-[var(--border-100)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--fg-300)]">
                        {item.group}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-300)]" />
                    </div>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-[var(--border-100)] bg-[var(--bg-200)] px-4 py-2 font-mono text-[11px] text-[var(--fg-300)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1"><Layers className="h-3 w-3" /> ↑↓ Navigate</span>
            <span className="inline-flex items-center gap-1"><FileText className="h-3 w-3" /> ↵ Open</span>
            <span className="inline-flex items-center gap-1"><Bell className="h-3 w-3" /> Esc Close</span>
          </div>
          <span>Shongket ⌘K</span>
        </div>
      </div>
    </div>
  );
}
