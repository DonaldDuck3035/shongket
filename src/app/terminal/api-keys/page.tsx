"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, Plus, Trash2 } from "lucide-react";
import { Button, StatusBadge } from "@/components/cf/primitives";

interface MaskedKey {
  id: string;
  label: string;
  keyPrefix: string;
  scopes: string[];
  lastUsedAt?: string | null;
  revokedAt?: string | null;
  createdAt: string;
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<MaskedKey[]>([]);
  const [canIssue, setCanIssue] = useState(false);
  const [label, setLabel] = useState("Research Desk Pipeline");
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/api-keys", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setKeys(data.keys);
      setCanIssue(Boolean(data.canIssueKeys));
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/api-keys", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setKeys(data.keys);
          setCanIssue(Boolean(data.canIssueKeys));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const issueKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNewSecret(null);
    const res = await fetch("/api/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label,
        scopes: ["quotes:read", "fundamentals:read", "disclosures:read", "blocks:read"],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setNewSecret(data.apiKey);
    await load();
  };

  const revoke = async (id: string) => {
    const res = await fetch(`/api/api-keys?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          B2B REST API Keys
        </h1>
        <p className="mt-1 text-xs text-[var(--fg-300)]">
          Raw keys are displayed once on creation and persisted solely as SHA-256 hashes. Requires Institutional Desk or Admin role (RBAC-enforced server-side).
        </p>
      </div>

      {!canIssue ? (
        <div className="rounded-sm border border-[var(--status-amber)]/40 bg-[var(--status-amber)]/10 p-4 text-xs text-[var(--status-amber)]">
          Your current role cannot issue live API keys. Switch to the <strong>Motijheel TREC Desk</strong> demo persona or upgrade inside Billing to unlock key issuance.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-sm border border-[var(--delta-down)]/40 bg-[var(--delta-down)]/10 p-3 text-xs text-[var(--delta-down)]">
          {error}
        </div>
      ) : null}

      {newSecret ? (
        <div className="rounded-sm border border-[var(--delta-up)]/50 bg-[var(--delta-up)]/10 p-4 space-y-1">
          <div className="text-xs font-semibold text-[var(--delta-up)]">Copy your API key now (shown once)</div>
          <code className="block break-all font-mono text-xs text-[var(--fg-200)]">{newSecret}</code>
        </div>
      ) : null}

      <form onSubmit={issueKey} className="flex flex-wrap gap-3 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="h-10 flex-1 min-w-[200px] rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)] px-3 text-sm"
          placeholder="API key label"
        />
        <Button type="submit" size="md" variant="primary" disabled={!canIssue}>
          <Plus className="h-4 w-4" /> Issue Key
        </Button>
      </form>

      <div className="space-y-3">
        {keys.length === 0 ? (
          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-8 text-center text-xs text-[var(--fg-300)]">
            No API keys issued for this organization yet.
          </div>
        ) : (
          keys.map((k) => (
            <div key={k.id} className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
              <div>
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[var(--accent-100)]" />
                  <span className="text-sm font-semibold text-[var(--fg-200)]">{k.label}</span>
                  <StatusBadge tone={k.revokedAt ? "down" : "up"}>
                    {k.revokedAt ? "Revoked" : "Active"}
                  </StatusBadge>
                </div>
                <div className="mt-1 font-mono text-xs text-[var(--fg-300)]">
                  {k.keyPrefix} · Scopes: {k.scopes.join(", ")}
                </div>
              </div>
              {!k.revokedAt ? (
                <Button size="sm" variant="secondary" onClick={() => revoke(k.id)}>
                  <Trash2 className="h-3.5 w-3.5" /> Revoke
                </Button>
              ) : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
