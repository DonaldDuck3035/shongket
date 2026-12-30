"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  ReceiptText,
  Settings,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/components/cf/auth-provider";
import { StatusBadge } from "@/components/cf/primitives";
import { roleLabel } from "@/lib/auth-shared";

const TERMINAL_NAV = [
  { href: "/terminal", label: "Overview", icon: LayoutDashboard },
  { href: "/terminal/portfolio", label: "BO Portfolio", icon: Briefcase },
  { href: "/terminal/tax", label: "NBR Tax Center", icon: ReceiptText },
  { href: "/terminal/alerts", label: "Alert Rules", icon: Bell },
  { href: "/terminal/notifications", label: "Inbox & Outbox", icon: Mail },
  { href: "/terminal/api-keys", label: "B2B API Keys", icon: KeyRound },
  { href: "/terminal/billing", label: "Billing & Webhooks", icon: CreditCard },
  { href: "/terminal/settings", label: "Settings & DNS", icon: Settings },
  { href: "/terminal/admin", label: "Admin Audit Log", icon: ShieldAlert },
];

export function TerminalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, org, logout } = useAuth();

  const onLogout = async () => {
    await logout();
    router.push("/auth");
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1280px] flex-col border-x border-dashed border-[var(--border-100)] lg:flex-row">
      <aside className="w-full shrink-0 border-b border-dashed border-[var(--border-100)] bg-[var(--bg-200)] p-4 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="mb-4 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-3.5">
          <div className="text-sm font-semibold text-[var(--fg-200)] truncate">
            {user?.name || "Loading session…"}
          </div>
          <div className="truncate font-mono text-[11px] text-[var(--fg-300)]">
            {org?.name || "—"}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {user ? <StatusBadge tone="accent">{roleLabel(user.role)}</StatusBadge> : null}
            {org ? (
              <StatusBadge tone={org.billingMode === "live" ? "up" : "amber"}>
                {org.billingMode} mode
              </StatusBadge>
            ) : null}
          </div>
        </div>

        <nav className="flex flex-row gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="Terminal sidebar">
          {TERMINAL_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/terminal" ? pathname === "/terminal" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[var(--bg-300)] text-[var(--fg-200)] border-l-2 border-l-[var(--accent-100)]"
                    : "text-[var(--fg-300)] hover:bg-[var(--bg-300)]/60 hover:text-[var(--fg-100)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-dashed border-[var(--border-100)] pt-4 hidden lg:block">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium text-[var(--fg-300)] hover:bg-[var(--bg-300)] hover:text-[var(--delta-down)] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out & Revoke Session
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
