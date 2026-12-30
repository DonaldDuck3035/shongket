"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button, StatusBadge } from "@/components/cf/primitives";
import type { TaxCalculationResult } from "@/lib/market/tax-engine";
import type { PortfolioLot, PortfolioTxType } from "@/lib/types";
import { formatBdt, formatPct } from "@/lib/utils";

const SAMPLE_CSV = `date,ticker,type,quantity,price,commissionPct
2025-07-14,MARICO,BUY,50,2310,0.4
2025-11-10,MARICO,DIVIDEND,50,120,0
2026-01-12,CITYBANK,BUY,5000,20.5,0.4
2026-05-05,CITYBANK,BONUS,500,0,0`;

export default function PortfolioPage() {
  const [lots, setLots] = useState<PortfolioLot[]>([]);
  const [summary, setSummary] = useState<TaxCalculationResult | null>(null);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [ticker, setTicker] = useState("SQURPHARMA");
  const [tradeDate, setTradeDate] = useState("2026-06-15");
  const [type, setType] = useState<PortfolioTxType>("BUY");
  const [quantity, setQuantity] = useState("200");
  const [priceBdt, setPriceBdt] = useState("215");

  const loadPortfolio = useCallback(async () => {
    const res = await fetch("/api/portfolio", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setLots(data.lots);
      setSummary(data.summary);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/portfolio", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setLots(data.lots);
          setSummary(data.summary);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const addLot = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ticker,
        tradeDate,
        type,
        quantity: Number(quantity),
        priceBdt: Number(priceBdt),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed to add transaction");
      return;
    }
    setFeedback(`Added ${type} lot for ${ticker.toUpperCase()}.`);
    await loadPortfolio();
  };

  const importCsv = async () => {
    setFeedback(null);
    const res = await fetch("/api/portfolio/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawText: csvText }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Import failed");
      return;
    }
    setFeedback(
      `Imported ${data.importedCount} broker transactions${data.truncatedByTier ? " (truncated by Free tier limit)" : ""}.`
    );
    await loadPortfolio();
  };

  const deleteLot = async (id: string) => {
    const res = await fetch(`/api/portfolio?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) await loadPortfolio();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          BO Portfolio & Broker Ledger Importer
        </h1>
        <p className="mt-1 text-xs text-[var(--fg-300)]">
          Because Bangladesh lacks open CDBL/broker APIs, paste your trade confirmation CSV or log trades directly to track bonus-diluted FIFO cost basis and Laga/CDBL fees.
        </p>
      </div>

      {feedback ? (
        <div className="rounded-sm border border-[var(--accent-100)]/40 bg-[var(--accent-100)]/10 px-4 py-2.5 text-xs text-[var(--fg-100)]">
          {feedback}
        </div>
      ) : null}

      {/* Holdings Summary */}
      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <div className="border-b border-[var(--border-100)] bg-[var(--bg-content)] px-4 py-3 text-sm font-semibold text-[var(--fg-200)]">
          Aggregated Holdings ({summary?.holdings.length ?? 0})
        </div>
        <table className="w-full min-w-[700px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] text-[10px] uppercase text-[var(--fg-300)]">
              <th className="py-2.5 px-4">Ticker</th>
              <th className="py-2.5 px-3 text-right">Qty</th>
              <th className="py-2.5 px-3 text-right">Bonus</th>
              <th className="py-2.5 px-3 text-right">Avg Cost</th>
              <th className="py-2.5 px-3 text-right">LTP</th>
              <th className="py-2.5 px-3 text-right">Value</th>
              <th className="py-2.5 px-4 text-right">Unrealized P&L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {summary?.holdings.map((h) => (
              <tr key={h.ticker}>
                <td className="py-2.5 px-4 font-semibold text-[var(--fg-200)]">{h.ticker}</td>
                <td className="py-2.5 px-3 text-right">{h.quantity.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right text-[var(--accent-100)]">{h.bonusSharesReceived}</td>
                <td className="py-2.5 px-3 text-right">৳{h.avgCostBdt.toFixed(2)}</td>
                <td className="py-2.5 px-3 text-right">৳{h.currentPriceBdt.toFixed(2)}</td>
                <td className="py-2.5 px-3 text-right">{formatBdt(h.marketValueBdt, 0)}</td>
                <td className={`py-2.5 px-4 text-right font-semibold ${h.unrealizedPnlBdt >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
                  {formatBdt(h.unrealizedPnlBdt, 0)} ({formatPct(h.unrealizedPnlPct)})
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Lot + Bulk CSV Import */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={addLot} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 space-y-3">
          <div className="text-sm font-semibold text-[var(--fg-200)]">Record Manual Lot</div>
          <div className="grid grid-cols-2 gap-3">
            <input value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder="Ticker" className="h-9 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs uppercase" />
            <input type="date" value={tradeDate} onChange={(e) => setTradeDate(e.target.value)} className="h-9 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs" />
            <select value={type} onChange={(e) => setType(e.target.value as PortfolioTxType)} className="h-9 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs">
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
              <option value="BONUS">BONUS</option>
              <option value="DIVIDEND">DIVIDEND (৳/sh)</option>
            </select>
            <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Qty" className="h-9 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs" />
            <input type="number" step="0.01" value={priceBdt} onChange={(e) => setPriceBdt(e.target.value)} placeholder="Price / Div per share" className="col-span-2 h-9 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs" />
          </div>
          <Button type="submit" size="sm" variant="primary">
            <Plus className="h-3.5 w-3.5" /> Add Transaction
          </Button>
        </form>

        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 space-y-3">
          <div className="text-sm font-semibold text-[var(--fg-200)]">Bulk Import Broker Confirmation CSV</div>
          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            rows={5}
            className="w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] p-3 font-mono text-xs text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
          />
          <Button type="button" size="sm" variant="secondary" onClick={importCsv}>
            <Upload className="h-3.5 w-3.5" /> Parse & Import Lots
          </Button>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <div className="border-b border-[var(--border-100)] bg-[var(--bg-content)] px-4 py-3 text-sm font-semibold text-[var(--fg-200)]">
          Raw Transaction Ledger ({lots.length})
        </div>
        <table className="w-full min-w-[640px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] text-[10px] uppercase text-[var(--fg-300)]">
              <th className="py-2 px-4">Date</th>
              <th className="py-2 px-3">Ticker</th>
              <th className="py-2 px-3">Type</th>
              <th className="py-2 px-3 text-right">Qty</th>
              <th className="py-2 px-3 text-right">Price</th>
              <th className="py-2 px-3 text-right">Fees</th>
              <th className="py-2 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {lots.map((l) => (
              <tr key={l.id}>
                <td className="py-2 px-4 text-[var(--fg-300)]">{l.tradeDate}</td>
                <td className="py-2 px-3 font-semibold">{l.ticker}</td>
                <td className="py-2 px-3">
                  <StatusBadge tone={l.type === "BUY" ? "blue" : l.type === "SELL" ? "down" : l.type === "BONUS" ? "amber" : "up"}>
                    {l.type}
                  </StatusBadge>
                </td>
                <td className="py-2 px-3 text-right">{l.quantity}</td>
                <td className="py-2 px-3 text-right">৳{l.priceBdt}</td>
                <td className="py-2 px-3 text-right">৳{l.feesBdt.toFixed(0)}</td>
                <td className="py-2 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => deleteLot(l.id)}
                    aria-label="Delete lot"
                    className="text-[var(--fg-300)] hover:text-[var(--delta-down)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
