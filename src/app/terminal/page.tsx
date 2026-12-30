"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, Briefcase, CreditCard, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/cf/auth-provider";
import { ButtonLink, StatusBadge } from "@/components/cf/primitives";
import type { TaxCalculationResult } from "@/lib/market/tax-engine";
import { formatBdt, formatPct, formatUsd } from "@/lib/utils";

export default function TerminalOverviewPage() {
  const { user, org } = useAuth();
  const [summary, setSummary] = useState<TaxCalculationResult | null>(null);
  const [usdBdt, setUsdBdt] = useState(122.4);
  const [alertCount, setAlertCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    void (async () => {
      const [pRes, aRes, nRes] = await Promise.all([
        fetch("/api/portfolio"),
        fetch("/api/alerts"),
        fetch("/api/notifications"),
      ]);
      if (pRes.ok) {
        const pData = await pRes.json();
        setSummary(pData.summary);
        setUsdBdt(pData.usdBdt || 122.4);
      }
      if (aRes.ok) {
        const aData = await aRes.json();
        setAlertCount(aData.alerts?.length ?? 0);
      }
      if (nRes.ok) {
        const nData = await nRes.json();
        setUnreadCount(
          (nData.notifications ?? []).filter((n: { readAt: string | null }) => !n.readAt).length
        );
      }
    })();
  }, []);

  const displayCurrency = user?.currency === "USD" ? "USD" : "BDT";
  const fmtMoney = (bdt: number) =>
    displayCurrency === "USD" ? formatUsd(bdt / usdBdt, 0) : formatBdt(bdt, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            Command Center
          </h1>
          <p className="mt-1 text-xs text-[var(--fg-300)]">
            All holdings, alerts, invoices, and API keys are isolated by Row-Level Security (`user_id` + `org_id`).
          </p>
        </div>
        {user && !user.emailVerified ? (
          <ButtonLink href="/terminal/settings" variant="secondary" size="sm">
            Verify Email Address
          </ButtonLink>
        ) : null}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono tabular-nums">
        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[10px] uppercase text-[var(--fg-300)]">BO Market Value ({displayCurrency})</div>
          <div className="mt-1.5 text-2xl font-semibold text-[var(--fg-200)]">
            {summary ? fmtMoney(summary.totals.marketValueBdt) : "—"}
          </div>
          <div className={`mt-1 text-xs ${(summary?.totals.unrealizedPnlBdt ?? 0) >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
            {summary ? `${formatPct(summary.totals.unrealizedPnlPct)} unrealized` : "Loading…"}
          </div>
        </div>

        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[10px] uppercase text-[var(--fg-300)]">Est. FY26–27 NBR Tax</div>
          <div className="mt-1.5 text-2xl font-semibold text-[var(--fg-200)]">
            {summary ? fmtMoney(summary.totalEstimatedTaxBdt) : "—"}
          </div>
          <div className="mt-1 text-xs text-[var(--fg-300)]">
            WHT {summary?.dividendWhtRatePct ?? 15}% · CGT 15% above ৳50L
          </div>
        </div>

        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[10px] uppercase text-[var(--fg-300)]">Active Event Alerts</div>
          <div className="mt-1.5 text-2xl font-semibold text-[var(--fg-200)]">{alertCount}</div>
          <div className="mt-1 text-xs text-[var(--accent-100)]">{unreadCount} unread notifications</div>
        </div>

        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[10px] uppercase text-[var(--fg-300)]">Subscription Health</div>
          <div className="mt-2">
            <StatusBadge
              tone={
                org?.subscriptionStatus === "active" || org?.subscriptionStatus === "trialing"
                  ? "up"
                  : org?.subscriptionStatus === "past_due"
                  ? "amber"
                  : "down"
              }
            >
              {org?.subscriptionStatus || "active"}
            </StatusBadge>
          </div>
          <div className="mt-2 text-xs text-[var(--fg-300)]">Plan: {org?.plan || "free"}</div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { href: "/terminal/portfolio", icon: Briefcase, title: "Import Broker Trade Confirmations", desc: "Paste CSV/ledger lines to auto-compute FIFO cost basis, bonus dilution, and Laga/CDBL fees." },
          { href: "/terminal/alerts", icon: Bell, title: "Configure Multi-Channel PSI Alerts", desc: "Trigger instant In-App, Email (RFC 8058), Web Push, or Telegram alerts on block trades or filings." },
          { href: "/terminal/billing", icon: CreditCard, title: "Test bKash/Stripe Webhooks & Edge Cases", desc: "Run signed HMAC-SHA256 upgrades with proration, 7-day trials, failure dunning, or refunds." },
          { href: "/terminal/settings", icon: ShieldCheck, title: "Review Sessions, SPF/DKIM & GDPR Export", desc: "Revoke individual devices, inspect DNS deliverability records, or download account JSON." },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 hover:border-[var(--accent-100)] transition-colors"
            >
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5 text-[var(--accent-100)]" />
                <ArrowRight className="h-4 w-4 text-[var(--fg-300)] group-hover:text-[var(--accent-100)]" />
              </div>
              <div className="mt-3 text-base font-medium text-[var(--fg-200)]">{card.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-300)]">{card.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
