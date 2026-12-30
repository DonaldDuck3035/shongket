"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCheck, Mail } from "lucide-react";
import { Button, StatusBadge } from "@/components/cf/primitives";
import type { EmailOutboxRecord, NotificationItem } from "@/lib/types";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [outbox, setOutbox] = useState<EmailOutboxRecord[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/notifications", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setNotifications(data.notifications);
      setOutbox(data.emailOutbox);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setNotifications(data.notifications);
          setOutbox(data.emailOutbox);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "PATCH" });
    await load();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
            Notification Inbox & Email Outbox
          </h1>
          <p className="mt-1 text-xs text-[var(--fg-300)]">
            Inspect delivered in-app alerts alongside rendered transactional emails carrying RFC 8058 unsubscribe headers.
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={markAllRead}>
          <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
        </Button>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--fg-200)]">In-App Feed ({notifications.length})</h2>
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`rounded-sm border p-4 ${
              n.readAt
                ? "border-[var(--border-100)] bg-[var(--bg-100)]"
                : "border-[var(--border-200)] border-l-[3px] border-l-[var(--accent-100)] bg-[var(--bg-content)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-medium text-[var(--fg-200)]">{n.title}</div>
              <StatusBadge tone={n.category === "billing" ? "amber" : n.category === "alert" ? "accent" : "blue"}>
                {n.category}
              </StatusBadge>
            </div>
            <p className="mt-1 text-xs text-[var(--fg-300)]">{n.body}</p>
            <div className="mt-2 font-mono text-[10px] text-[var(--fg-300)]">{n.createdAt.slice(0, 19).replace("T", " ")} UTC</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--fg-200)]">
          <Mail className="h-4 w-4 text-[var(--accent-100)]" />
          Transactional Email Outbox ({outbox.length})
        </h2>
        {outbox.map((e) => (
          <div key={e.id} className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-medium text-[var(--fg-200)]">{e.subject}</div>
              <StatusBadge tone={e.status === "delivered_api" ? "up" : e.status === "failed" ? "down" : "amber"}>
                {e.status}
              </StatusBadge>
            </div>
            <div className="font-mono text-[11px] text-[var(--fg-300)]">
              To: {e.recipient} · Template: {e.template} · List-Unsubscribe-Post: {e.headers["List-Unsubscribe-Post"] || "—"}
            </div>
            <p className="text-xs text-[var(--fg-100)] bg-[var(--bg-100)] border border-[var(--border-100)] rounded-sm p-3">
              {e.bodyText}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
