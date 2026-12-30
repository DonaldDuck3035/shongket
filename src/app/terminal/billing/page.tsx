"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CreditCard, RefreshCw, RotateCcw } from "lucide-react";
import { useAuth } from "@/components/cf/auth-provider";
import { Button, StatusBadge } from "@/components/cf/primitives";
import type { PlanDefinition } from "@/lib/billing";
import type { InvoiceRecord, Organization, WebhookEventRecord } from "@/lib/types";

export default function BillingPage() {
  const { refresh } = useAuth();
  const [org, setOrg] = useState<Organization | null>(null);
  const [catalog, setCatalog] = useState<PlanDefinition[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEventRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/billing", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setOrg(data.org);
      setCatalog(data.catalog);
      setInvoices(data.invoices);
      setWebhooks(data.webhooks);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/billing", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setOrg(data.org);
          setCatalog(data.catalog);
          setInvoices(data.invoices);
          setWebhooks(data.webhooks);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const trigger = async (body: Record<string, unknown>) => {
    setStatusMsg(null);
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setStatusMsg(res.ok ? `Processed ${data.status || data.billingMode || "ok"} (event: ${data.eventId || "mode"})` : data.error);
    await load();
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            Billing, Gateways & Webhook Ledger
          </h1>
          <p className="mt-1 text-xs text-[var(--fg-300)]">
            Dual-gateway SSLCommerz/bKash (`BDT`) and Stripe (`USD`) lifecycle with Test vs. Live modes, proration credits, 7-day trials, failure grace periods, and refund revocation.
          </p>
        </div>
        {org ? (
          <div className="flex items-center gap-2">
            <StatusBadge tone={org.billingMode === "live" ? "up" : "amber"}>
              {org.billingMode} Mode
            </StatusBadge>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => trigger({ action: "toggle_mode", mode: org.billingMode === "test" ? "live" : "test" })}
            >
              Switch to {org.billingMode === "test" ? "Live" : "Test"}
            </Button>
          </div>
        ) : null}
      </div>

      {statusMsg ? (
        <div className="rounded-sm border border-[var(--accent-100)]/40 bg-[var(--accent-100)]/10 px-4 py-2.5 text-xs text-[var(--fg-100)]">
          {statusMsg}
        </div>
      ) : null}

      {/* Edge-Case Controls */}
      <div className="flex flex-wrap gap-2 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
        <Button size="sm" variant="secondary" onClick={() => trigger({ action: "start_trial", plan: "nrb_usd" })}>
          <RefreshCw className="h-3.5 w-3.5" /> Start 7-Day Trial (NRB)
        </Button>
        <Button size="sm" variant="secondary" onClick={() => trigger({ action: "simulate_failure" })}>
          <AlertTriangle className="h-3.5 w-3.5" /> Simulate Renewal Failure (Dunning)
        </Button>
        <Button size="sm" variant="danger" onClick={() => trigger({ action: "request_refund" })}>
          <RotateCcw className="h-3.5 w-3.5" /> Issue Refund (Revoke Entitlement)
        </Button>
      </div>

      {/* Plan Switcher */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {catalog
          .filter((p) => p.id !== "free")
          .map((plan) => {
            const active = org?.plan === plan.id;
            return (
              <div key={plan.id} className={`rounded-sm border p-5 ${active ? "border-[var(--accent-100)] bg-[var(--bg-300)]" : "border-[var(--border-100)] bg-[var(--bg-content)]"}`}>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-[var(--fg-200)]">{plan.name}</div>
                  {active ? <StatusBadge tone="up">Current</StatusBadge> : <StatusBadge tone="neutral">{plan.gateway === "stripe" ? "Stripe" : "bKash"}</StatusBadge>}
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--fg-200)]">
                  {plan.currency === "BDT" ? `৳${plan.priceBdtMonthly}` : `$${plan.priceUsdMonthly}`}
                  <span className="text-xs font-normal text-[var(--fg-300)]"> / mo</span>
                </div>
                <Button
                  size="sm"
                  variant={active ? "secondary" : "primary"}
                  className="mt-4 w-full"
                  onClick={() => trigger({ action: "checkout", plan: plan.id })}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  {active ? "Renew Test Invoice" : "Upgrade (Prorated)"}
                </Button>
              </div>
            );
          })}
      </div>

      {/* Invoices */}
      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <div className="border-b border-[var(--border-100)] bg-[var(--bg-content)] px-4 py-3 text-sm font-semibold text-[var(--fg-200)]">
          Invoices ({invoices.length})
        </div>
        <table className="w-full min-w-[640px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] text-[10px] uppercase text-[var(--fg-300)]">
              <th className="py-2 px-4">ID</th>
              <th className="py-2 px-3">Plan</th>
              <th className="py-2 px-3">Gateway</th>
              <th className="py-2 px-3 text-right">Amount</th>
              <th className="py-2 px-3 text-right">Proration</th>
              <th className="py-2 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="py-2.5 px-4 text-[var(--fg-300)]">{inv.id}</td>
                <td className="py-2.5 px-3">{inv.plan}</td>
                <td className="py-2.5 px-3">{inv.gateway}</td>
                <td className="py-2.5 px-3 text-right">{inv.currency} {inv.amount}</td>
                <td className="py-2.5 px-3 text-right text-[var(--delta-up)]">
                  {inv.prorationCredit > 0 ? `-${inv.currency} ${inv.prorationCredit}` : "—"}
                </td>
                <td className="py-2.5 px-4 text-right">
                  <StatusBadge tone={inv.status === "paid" ? "up" : inv.status === "failed" ? "down" : "amber"}>
                    {inv.status}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Webhook Deduplication Log */}
      <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
        <div className="mb-3 text-sm font-semibold text-[var(--fg-200)]">
          Verified Idempotent Webhook Events ({webhooks.length})
        </div>
        <div className="space-y-2 font-mono text-xs">
          {webhooks.map((w) => (
            <div key={w.eventId} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-100)] pb-2">
              <span className="text-[var(--fg-100)]">{w.eventType} · {w.payloadSummary}</span>
              <span className="text-[var(--fg-300)]">{w.eventId}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
