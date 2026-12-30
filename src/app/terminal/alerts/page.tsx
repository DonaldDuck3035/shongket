"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BellRing, Plus, Send, Trash2 } from "lucide-react";
import { Button, StatusBadge } from "@/components/cf/primitives";
import type { AlertChannel, AlertCondition, AlertRule } from "@/lib/types";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertRule[]>([]);
  const [ticker, setTicker] = useState("BRACBANK");
  const [condition, setCondition] = useState<AlertCondition>("BLOCK_TRADE_5L");
  const [threshold, setThreshold] = useState("500000");
  const [channels, setChannels] = useState<AlertChannel[]>(["in_app", "email", "web_push"]);
  const [pushStatus, setPushStatus] = useState<string>("Not enabled");
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/alerts", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAlerts(data.alerts);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/alerts", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setAlerts(data.alerts);
      })
      .catch(() => {});
    if (typeof Notification !== "undefined") {
      const perm = Notification.permission;
      queueMicrotask(() => {
        if (active) setPushStatus(perm);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const enableWebPush = async () => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("Notification" in window)) {
      setPushStatus("Browser unsupported");
      return;
    }
    try {
      await navigator.serviceWorker.register("/sw.js");
      const perm = await Notification.requestPermission();
      setPushStatus(perm);
    } catch {
      setPushStatus("Registration error");
    }
  };

  const toggleChannel = (ch: AlertChannel) => {
    setChannels((prev) =>
      prev.includes(ch) ? (prev.length > 1 ? prev.filter((c) => c !== ch) : prev) : [...prev, ch]
    );
  };

  const createAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ticker,
        condition,
        thresholdValue: threshold ? Number(threshold) : null,
        channels,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Unable to create alert rule");
      return;
    }
    setMessage(`Alert created for ${ticker.toUpperCase()}.`);
    await load();
  };

  const testDispatch = async (alertId: string) => {
    const res = await fetch("/api/alerts/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alertId }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(`Test fired to [${data.dispatchedChannels.join(", ")}] — inspect Inbox & Email Outbox.`);
      await load();
    }
  };

  const removeAlert = async (id: string) => {
    const res = await fetch(`/api/alerts?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            Structured Event & Price Alerts
          </h1>
          <p className="mt-1 text-xs text-[var(--fg-300)]">
            Trigger notifications on Block Trades (Tk 5L+), Sponsor declarations, Dividend/EPS PSI filings, or Z-category risk flags.
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={enableWebPush}>
          <BellRing className="h-3.5 w-3.5" />
          Web Push: {pushStatus}
        </Button>
      </div>

      {message ? (
        <div className="rounded-sm border border-[var(--accent-100)]/40 bg-[var(--accent-100)]/10 px-4 py-2.5 text-xs text-[var(--fg-100)]">
          {message}
        </div>
      ) : null}

      <form onSubmit={createAlert} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder="Ticker (e.g. BRACBANK)" className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs uppercase" />
          <select value={condition} onChange={(e) => setCondition(e.target.value as AlertCondition)} className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs">
            <option value="BLOCK_TRADE_5L">Block Trade ≥ Tk 5 Lakh</option>
            <option value="PSI_DIVIDEND">Dividend PSI Filing</option>
            <option value="PSI_EPS">Quarterly EPS PSI</option>
            <option value="INSIDER_FILING">Sponsor Buy/Sell Declaration</option>
            <option value="Z_CATEGORY_RISK">Z-Category / Qualified Audit</option>
            <option value="PRICE_ABOVE">Price Above (Tk)</option>
            <option value="PRICE_BELOW">Price Below (Tk)</option>
          </select>
          <input type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)} placeholder="Optional threshold" className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["in_app", "email", "web_push", "telegram"] as AlertChannel[]).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => toggleChannel(ch)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase cursor-pointer ${
                  channels.includes(ch)
                    ? "border-[var(--accent-100)] bg-[var(--accent-100)] text-[#fffbf5]"
                    : "border-[var(--border-100)] text-[var(--fg-300)]"
                }`}
              >
                {ch.replace("_", " ")}
              </button>
            ))}
          </div>
          <Button type="submit" size="sm" variant="primary">
            <Plus className="h-3.5 w-3.5" /> Create Rule
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        {alerts.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-sm">
                <span className="font-semibold text-[var(--fg-200)]">{a.ticker}</span>
                <StatusBadge tone="accent">{a.condition}</StatusBadge>
              </div>
              <div className="mt-1 font-mono text-[11px] text-[var(--fg-300)]">
                Channels: {a.channels.join(", ")} {a.lastTriggeredAt ? `· Last test: ${a.lastTriggeredAt.slice(0, 16)}` : ""}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => testDispatch(a.id)}>
                <Send className="h-3.5 w-3.5" /> Test Fire
              </Button>
              <button type="button" onClick={() => removeAlert(a.id)} className="p-2 text-[var(--fg-300)] hover:text-[var(--delta-down)] cursor-pointer" aria-label="Delete alert">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
