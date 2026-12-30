"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ShieldCheck, UserPlus } from "lucide-react";
import { useAuth } from "@/components/cf/auth-provider";
import { Button, GuideRail, PillTabs, StatusBadge } from "@/components/cf/primitives";
import { safeInternalRedirect } from "@/lib/utils";

const DEMO_PERSONAS = [
  { id: "pro_bdt" as const, title: "Dhaka Pro Trader", email: "pro@shongket.bd", role: "pro_bdt", desc: "Resident investor · BO lots + bonus shares + alerts" },
  { id: "nrb_usd" as const, title: "London NRB Investor", email: "nrb@shongket.bd", role: "nrb_usd", desc: "Non-resident · USD currency + 25% dividend WHT" },
  { id: "institutional_b2b" as const, title: "Motijheel TREC Desk", email: "desk@motijheelalpha.bd", role: "institutional_b2b", desc: "B2B Research · Live API key issuance enabled" },
  { id: "free" as const, title: "Free Starter Retail", email: "free@shongket.bd", role: "free", desc: "Unverified email · Tests tier upgrade gates" },
  { id: "admin" as const, title: "Platform Admin", email: "admin@shongket.bd", role: "admin", desc: "Full audit log & webhook deduplication console" },
];

function AuthFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const nextPath = safeInternalRedirect(params.get("next"), "/terminal");
  const initialMode = params.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<"login" | "signup" | "reset">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [residency, setResidency] = useState<"resident" | "nrb" | "corporate">("resident");
  const [websiteUrl, setWebsiteUrl] = useState(""); // honeypot bot trap
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      if (mode === "reset") {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "request", email }),
        });
        const data = await res.json();
        setMessage({ tone: res.ok ? "ok" : "error", text: data.message || data.error });
        return;
      }

      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { name, email, password, residency, website_url: websiteUrl }
          : { email, password, website_url: websiteUrl };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ tone: "error", text: data.error || "Authentication failed" });
        return;
      }
      await refresh();
      router.push(nextPath);
    } catch {
      setMessage({ tone: "error", text: "Network error — please retry." });
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async (persona: (typeof DEMO_PERSONAS)[number]["id"]) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona }),
      });
      if (!res.ok) {
        setMessage({ tone: "error", text: "Unable to start demo session." });
        return;
      }
      await refresh();
      router.push(nextPath);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GuideRail className="py-12" showBottomBorder={false}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-6 sm:p-8">
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            {mode === "signup" ? "Create your Shongket account" : mode === "reset" ? "Reset password" : "Sign in to Shongket"}
          </h1>
          <p className="mt-2 text-xs text-[var(--fg-300)]">
            Sessions use HttpOnly, SameSite=Lax HS256 JWT cookies backed by server-revocable session IDs (`jti`).
          </p>

          <div className="mt-5">
            <PillTabs
              compact
              value={mode}
              onChange={setMode}
              options={[
                { value: "login", label: "Sign In" },
                { value: "signup", label: "Sign Up" },
                { value: "reset", label: "Reset Password" },
              ]}
            />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Hidden bot honeypot */}
            <input
              type="text"
              name="website_url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {mode === "signup" ? (
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase text-[var(--fg-300)]">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
                  placeholder="Rafid Rahman"
                />
              </div>
            ) : null}

            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase text-[var(--fg-300)]">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
                placeholder="you@domain.com"
              />
            </div>

            {mode !== "reset" ? (
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase text-[var(--fg-300)]">Password</label>
                <input
                  required
                  type="password"
                  minLength={mode === "signup" ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
                  placeholder="••••••••"
                />
              </div>
            ) : null}

            {mode === "signup" ? (
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase text-[var(--fg-300)]">Tax Residency</label>
                <select
                  value={residency}
                  onChange={(e) => setResidency(e.target.value as "resident" | "nrb" | "corporate")}
                  className="h-10 w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm text-[var(--fg-100)] outline-none focus:border-[var(--accent-100)]"
                >
                  <option value="resident">Resident Individual (15% WHT · Tk 50L CGT exempt)</option>
                  <option value="nrb">Non-Resident Bangladeshi / NRB (25% WHT)</option>
                  <option value="corporate">Corporate / Institutional (15% flat CGT)</option>
                </select>
              </div>
            ) : null}

            {message ? (
              <div
                className={`rounded-sm border px-3 py-2 text-xs ${
                  message.tone === "error"
                    ? "border-[var(--delta-down)]/40 bg-[var(--delta-down)]/10 text-[var(--delta-down)]"
                    : "border-[var(--delta-up)]/40 bg-[var(--delta-up)]/10 text-[var(--delta-up)]"
                }`}
              >
                {message.text}
              </div>
            ) : null}

            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              {mode === "signup" ? <UserPlus className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {loading
                ? "Processing…"
                : mode === "signup"
                ? "Create Account & Launch"
                : mode === "reset"
                ? "Send Reset Token"
                : "Sign In"}
            </Button>
          </form>
        </div>

        {/* 1-Click RBAC Demo Workspaces */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-6">
            <div className="flex items-center gap-2 text-lg font-medium text-[var(--fg-200)]">
              <ShieldCheck className="h-5 w-5 text-[var(--accent-100)]" />
              Instant 1-Click Demo Personas
            </div>
            <p className="mt-1.5 text-xs text-[var(--fg-300)]">
              Verify Row-Level Security isolation, RBAC feature gates, NBR tax modes, and webhook ledgers instantly across five pre-seeded accounts.
            </p>
            <div className="mt-5 space-y-2.5">
              {DEMO_PERSONAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemo(p.id)}
                  className="w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] p-4 text-left hover:border-[var(--accent-100)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--fg-200)]">{p.title}</span>
                    <StatusBadge tone="accent">{p.role}</StatusBadge>
                  </div>
                  <div className="mt-1 text-xs text-[var(--fg-300)]">{p.desc}</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--fg-300)]">{p.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </GuideRail>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<GuideRail className="py-16 text-center text-sm text-[var(--fg-300)]">Loading authentication…</GuideRail>}>
      <AuthFormInner />
    </Suspense>
  );
}
