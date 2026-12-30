"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, MailCheck, ShieldCheck, Trash2 } from "lucide-react";
import { useAuth } from "@/components/cf/auth-provider";
import { Button, StatusBadge } from "@/components/cf/primitives";
import type { CurrencyCode, ResidencyStatus, UserSession } from "@/lib/types";

interface DnsRec {
  type: string;
  host: string;
  value: string;
  status: string;
  purpose: string;
}

export default function SettingsPage() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState("");
  const [residency, setResidency] = useState<ResidencyStatus>("resident");
  const [currency, setCurrency] = useState<CurrencyCode>("BDT");
  const [dnsRecords, setDnsRecords] = useState<DnsRec[]>([]);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>("");
  const [verifyToken, setVerifyToken] = useState("");
  const [demoHint, setDemoHint] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [aRes, sRes] = await Promise.all([
      fetch("/api/account", { cache: "no-store" }),
      fetch("/api/account/sessions", { cache: "no-store" }),
    ]);
    if (aRes.ok) {
      const aData = await aRes.json();
      setName(aData.user.name);
      setResidency(aData.user.residency);
      setCurrency(aData.user.currency);
      setDnsRecords(aData.emailDnsRecords || []);
      setDemoHint(aData.demoVerifyToken || null);
    }
    if (sRes.ok) {
      const sData = await sRes.json();
      setSessions(sData.sessions || []);
      setCurrentSessionId(sData.currentSessionId || "");
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/account", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/account/sessions", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([aData, sData]) => {
        if (!active) return;
        if (aData) {
          setName(aData.user.name);
          setResidency(aData.user.residency);
          setCurrency(aData.user.currency);
          setDnsRecords(aData.emailDnsRecords || []);
          setDemoHint(aData.demoVerifyToken || null);
        }
        if (sData) {
          setSessions(sData.sessions || []);
          setCurrentSessionId(sData.currentSessionId || "");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, residency, currency }),
    });
    setMsg(res.ok ? "Preferences saved." : "Unable to update profile.");
    await refresh();
  };

  const verifyEmail = async () => {
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: verifyToken }),
    });
    const data = await res.json();
    setMsg(res.ok ? "Email verified successfully." : data.error);
    await refresh();
    await load();
  };

  const revokeSession = async (id: string) => {
    await fetch(`/api/account/sessions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  };

  const revokeOthers = async () => {
    const res = await fetch("/api/account/sessions?others=true", { method: "DELETE" });
    const data = await res.json();
    setMsg(`Revoked ${data.revokedCount ?? 0} other active session(s).`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Account Lifecycle, Sessions & Email DNS
        </h1>
        <p className="mt-1 text-xs text-[var(--fg-300)]">
          Manage tax residency, display currency, email verification, active JWT sessions, GDPR data exports, and SPF/DKIM/DMARC deliverability readiness.
        </p>
      </div>

      {msg ? (
        <div className="rounded-sm border border-[var(--accent-100)]/40 bg-[var(--accent-100)]/10 px-4 py-2.5 text-xs">
          {msg}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 space-y-4">
          <div className="text-sm font-semibold text-[var(--fg-200)]">Profile & Tax Defaults</div>
          <input value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <select value={residency} onChange={(e) => setResidency(e.target.value as ResidencyStatus)} className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-xs">
              <option value="resident">Resident (15% WHT)</option>
              <option value="nrb">NRB (25% WHT)</option>
              <option value="corporate">Corporate</option>
              <option value="sponsor">Sponsor (Sec 135)</option>
            </select>
            <select value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)} className="h-10 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-xs">
              <option value="BDT">BDT (৳)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" variant="primary">Save Preferences</Button>
            <a
              href="/api/account/export"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-100)] px-4 text-xs font-medium hover:border-[var(--accent-100)]"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON (GDPR)
            </a>
          </div>
        </form>

        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-[var(--fg-200)]">Email Verification</div>
            <StatusBadge tone={user?.emailVerified ? "up" : "amber"}>
              {user?.emailVerified ? "Verified" : "Unverified"}
            </StatusBadge>
          </div>
          {!user?.emailVerified ? (
            <>
              <p className="text-xs text-[var(--fg-300)]">
                Enter the verification token dispatched to your outbox{demoHint ? ` (demo token: ${demoHint})` : ""}.
              </p>
              <div className="flex gap-2">
                <input
                  value={verifyToken}
                  onChange={(e) => setVerifyToken(e.target.value)}
                  placeholder="Verification token"
                  className="h-9 flex-1 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 font-mono text-xs"
                />
                <Button size="sm" variant="primary" onClick={verifyEmail}>
                  <MailCheck className="h-3.5 w-3.5" /> Verify
                </Button>
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--delta-up)]">Your email address {user.email} is confirmed.</p>
          )}
        </div>
      </div>

      {/* Active Sessions */}
      <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--fg-200)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-100)]" />
            Active Device Sessions ({sessions.length})
          </div>
          <Button size="sm" variant="secondary" onClick={revokeOthers}>Sign Out Other Devices</Button>
        </div>
        <div className="space-y-2 font-mono text-xs">
          {sessions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] p-3">
              <div>
                <div className="text-[var(--fg-100)]">
                  {s.id === currentSessionId ? "Current Session · " : ""}
                  {s.ipAddress}
                </div>
                <div className="text-[10px] text-[var(--fg-300)] max-w-md truncate">{s.userAgent}</div>
              </div>
              {s.id === currentSessionId ? (
                <StatusBadge tone="up">Active</StatusBadge>
              ) : (
                <button type="button" onClick={() => revokeSession(s.id)} className="text-[var(--delta-down)] hover:underline cursor-pointer">
                  <Trash2 className="h-3.5 w-3.5 inline mr-1" />Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SPF/DKIM/DMARC DNS Deliverability Inspector */}
      <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 space-y-3">
        <div className="text-sm font-semibold text-[var(--fg-200)]">
          Transactional Email DNS Checklist (SPF / DKIM / DMARC)
        </div>
        <div className="space-y-2.5">
          {dnsRecords.map((rec) => (
            <div key={rec.type} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] p-3.5">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-semibold text-[var(--accent-100)]">{rec.type} · Host: {rec.host}</span>
                <StatusBadge tone="blue">{rec.status}</StatusBadge>
              </div>
              <code className="mt-1.5 block break-all font-mono text-[11px] text-[var(--fg-200)]">{rec.value}</code>
              <p className="mt-1 text-xs text-[var(--fg-300)]">{rec.purpose}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
