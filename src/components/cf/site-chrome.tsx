"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, Monitor, Moon, Search, Sun, X } from "lucide-react";
import { useAuth } from "@/components/cf/auth-provider";
import { CommandPalette } from "@/components/cf/command-palette";
import { ButtonLink, ShongketLogo } from "@/components/cf/primitives";
import { usePreferences, type ThemePreference } from "@/components/cf/theme-provider";
import { getDseSessionStatus, type DseClockSnapshot } from "@/lib/market/dse-clock";

const NAV_LINKS = [
  { href: "/markets", label: "Markets" },
  { href: "/screener", label: "Screener" },
  { href: "/disclosures", label: "Filings" },
  { href: "/block-trades", label: "Blocks" },
  { href: "/compare", label: "Compare" },
  { href: "/developers", label: "API" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { locale, setLocale } = usePreferences();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clock, setClock] = useState<DseClockSnapshot | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setClock(getDseSessionStatus());
    });
    const id = setInterval(() => setClock(getDseSessionStatus()), 60_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 h-[60px] w-full border-b border-[var(--border-100)] bg-[var(--bg-100)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand + TradingView/Koyfin inline command search */}
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/" className="shrink-0">
              <ShongketLogo />
            </Link>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:flex h-9 w-[210px] xl:w-[270px] items-center justify-between gap-2 rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] px-3 text-xs text-[var(--fg-300)] hover:border-[var(--accent-200)] hover:text-[var(--fg-100)] transition-colors cursor-pointer"
              aria-label="Search DSE tickers and tools"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0 text-[var(--fg-300)]" />
                <span className="truncate">Search ticker, filing, ratio…</span>
              </span>
              <kbd className="rounded border border-[var(--border-100)] bg-[var(--bg-200)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-300)]">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Primary Market Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent-200)]"
                      : "text-[var(--fg-100)] hover:bg-[var(--bg-300)] hover:text-[var(--fg-200)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Session Status & Account Controls */}
          <div className="flex items-center gap-2">
            {clock ? (
              <Link
                href="/markets"
                className="hidden 2xl:inline-flex items-center gap-1.5 rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] px-2.5 py-1 font-mono text-[11px] tabular-nums text-[var(--fg-300)] hover:border-[var(--border-200)]"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    clock.isMarketOpen ? "bg-[var(--delta-up)]" : "bg-[var(--status-amber)]"
                  }`}
                />
                <span className="text-[var(--fg-100)]">
                  {locale === "bn" ? clock.labelBn : clock.label}
                </span>
                <span>{clock.dhakaTimeText}</span>
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex sm:hidden h-8 w-8 items-center justify-center rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] text-[var(--fg-100)] cursor-pointer"
              aria-label="Search"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "bn" : "en")}
              className="hidden sm:inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] px-2.5 font-mono text-[11px] text-[var(--fg-300)] hover:border-[var(--border-200)] hover:text-[var(--fg-200)] cursor-pointer"
              title="Switch English / বাংলা"
            >
              <Globe className="h-3.5 w-3.5" />
              {locale === "en" ? "বাং" : "EN"}
            </button>

            {user ? (
              <ButtonLink href="/terminal" size="sm" variant="primary" className="hidden sm:inline-flex">
                Terminal
              </ButtonLink>
            ) : (
              <>
                <Link
                  href="/auth"
                  className="hidden sm:inline-flex h-8 items-center rounded-md px-2.5 text-[13px] font-medium text-[var(--fg-100)] hover:bg-[var(--bg-300)]"
                >
                  Sign In
                </Link>
                <ButtonLink href="/auth?mode=signup" size="sm" variant="primary" className="hidden sm:inline-flex">
                  Get Started
                </ButtonLink>
              </>
            )}

            <button
              type="button"
              className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] text-[var(--fg-100)] cursor-pointer"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-b border-[var(--border-100)] bg-[var(--bg-200)] px-4 py-3">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-[var(--fg-100)] hover:bg-[var(--bg-300)]"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 flex items-center gap-2 border-t border-[var(--border-100)] pt-3">
                <ButtonLink href={user ? "/terminal" : "/auth"} size="sm" variant="primary" className="flex-1">
                  {user ? "Open Terminal" : "Sign In / Demo"}
                </ButtonLink>
                <button
                  type="button"
                  onClick={() => setLocale(locale === "en" ? "bn" : "en")}
                  className="h-8 rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] px-3 font-mono text-xs text-[var(--fg-100)] cursor-pointer"
                >
                  {locale === "en" ? "বাংলা" : "EN"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}

export function SiteFooter() {
  const { theme, setTheme } = usePreferences();
  const options: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
    { value: "system", label: "System", icon: <Monitor className="h-3.5 w-3.5" /> },
    { value: "light", label: "Light", icon: <Sun className="h-3.5 w-3.5" /> },
    { value: "dark", label: "Dark", icon: <Moon className="h-3.5 w-3.5" /> },
  ];

  return (
    <footer className="w-full border-t border-[var(--border-100)] bg-[var(--bg-200)]">
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <ShongketLogo />
            <p className="text-xs leading-relaxed text-[var(--fg-300)]">
              Institutional fundamental intelligence, forensic red-flag tracking, and NBR tax analytics for Bangladesh’s capital markets.
            </p>
            <div className="inline-flex rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] p-1">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  aria-label={`Use ${opt.label} theme`}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-[5px] transition-colors cursor-pointer ${
                    theme === opt.value
                      ? "bg-[var(--accent-100)] text-white"
                      : "text-[var(--fg-300)] hover:text-[var(--fg-200)]"
                  }`}
                >
                  {opt.icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-300)]">
              Markets
            </div>
            <ul className="space-y-2 text-xs text-[var(--fg-100)]">
              <li><Link href="/markets" className="hover:text-[var(--accent-200)]">Market Pulse & 3D Map</Link></li>
              <li><Link href="/screener" className="hover:text-[var(--accent-200)]">Equity Screener</Link></li>
              <li><Link href="/disclosures" className="hover:text-[var(--accent-200)]">PSI Filings (EN/বাং)</Link></li>
              <li><Link href="/block-trades" className="hover:text-[var(--accent-200)]">Block Market</Link></li>
              <li><Link href="/compare" className="hover:text-[var(--accent-200)]">Peer & Bank CAMELS</Link></li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-300)]">
              Terminal
            </div>
            <ul className="space-y-2 text-xs text-[var(--fg-100)]">
              <li><Link href="/terminal" className="hover:text-[var(--accent-200)]">Command Center</Link></li>
              <li><Link href="/terminal/portfolio" className="hover:text-[var(--accent-200)]">BO Portfolio Importer</Link></li>
              <li><Link href="/terminal/tax" className="hover:text-[var(--accent-200)]">2026–27 NBR Tax Center</Link></li>
              <li><Link href="/terminal/alerts" className="hover:text-[var(--accent-200)]">Event & Price Alerts</Link></li>
              <li><Link href="/terminal/billing" className="hover:text-[var(--accent-200)]">Billing & Webhooks</Link></li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-300)]">
              Developers
            </div>
            <ul className="space-y-2 text-xs text-[var(--fg-100)]">
              <li><Link href="/developers" className="hover:text-[var(--accent-200)]">REST API Sandbox</Link></li>
              <li><Link href="/api/v1/quotes" className="hover:text-[var(--accent-200)]">Quotes JSON</Link></li>
              <li><Link href="/api/health" className="hover:text-[var(--accent-200)]">System Health</Link></li>
              <li><Link href="/pricing" className="hover:text-[var(--accent-200)]">BDT & USD Pricing</Link></li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-300)]">
              Compliance
            </div>
            <ul className="space-y-2 text-xs text-[var(--fg-100)]">
              <li><Link href="/legal/disclosures" className="hover:text-[var(--accent-200)]">BSEC Non-Advisory</Link></li>
              <li><Link href="/legal/terms" className="hover:text-[var(--accent-200)]">Terms of Service</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-[var(--accent-200)]">Privacy Policy</Link></li>
              <li><Link href="/legal/refunds" className="hover:text-[var(--accent-200)]">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border-100)] pt-6 text-xs text-[var(--fg-300)] md:flex-row md:items-center md:justify-between">
          <div>
            © {new Date().getFullYear()} Shongket (সংকেত). Informational research platform — not investment or tax advice under BSEC rules.
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span>Asia/Dhaka (UTC+6)</span>
            <span>DSE Quotes Delayed ≥15m</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
