"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { StatusBadge } from "@/components/cf/primitives";
import type { AuditLogEntry } from "@/lib/types";

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [role, setRole] = useState<string>("");
  const [webhookCount, setWebhookCount] = useState<number | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/audit-logs", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
        setRole(data.role || "");
        setWebhookCount(data.webhookEventsCount);
        setUserCount(data.totalUsersCount);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            Security Audit Trail
          </h1>
          <p className="mt-1 text-xs text-[var(--fg-300)]">
            Non-admin roles see strictly their own org’s events via RLS. Switch to the Platform Admin persona to inspect global platform audit & webhook counts.
          </p>
        </div>
        <StatusBadge tone="accent">
          <ShieldAlert className="h-3 w-3" /> Scope: {role === "admin" ? "GLOBAL ADMIN" : "ORG-SCOPED RLS"}
        </StatusBadge>
      </div>

      {role === "admin" ? (
        <div className="grid grid-cols-2 gap-4 font-mono tabular-nums max-w-md">
          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
            <div className="text-[10px] text-[var(--fg-300)]">Total Users</div>
            <div className="mt-1 text-2xl font-semibold text-[var(--fg-200)]">{userCount ?? 0}</div>
          </div>
          <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4">
            <div className="text-[10px] text-[var(--fg-300)]">Verified Webhooks</div>
            <div className="mt-1 text-2xl font-semibold text-[var(--fg-200)]">{webhookCount ?? 0}</div>
          </div>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <table className="w-full min-w-[680px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] bg-[var(--bg-content)] text-[10px] uppercase text-[var(--fg-300)]">
              <th className="py-2.5 px-4">Timestamp</th>
              <th className="py-2.5 px-3">Action</th>
              <th className="py-2.5 px-3">Resource</th>
              <th className="py-2.5 px-3">Outcome</th>
              <th className="py-2.5 px-4 text-right">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="py-2.5 px-4 text-[var(--fg-300)]">{l.createdAt.slice(0, 19).replace("T", " ")}</td>
                <td className="py-2.5 px-3 text-[var(--fg-200)]">{l.action}</td>
                <td className="py-2.5 px-3 text-[var(--fg-300)]">{l.resource}</td>
                <td className="py-2.5 px-3">
                  <StatusBadge tone={l.outcome === "allow" ? "up" : "down"}>{l.outcome}</StatusBadge>
                </td>
                <td className="py-2.5 px-4 text-right text-[var(--fg-300)]">{l.ipAddress || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
