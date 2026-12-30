"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, Menu, Monitor, Moon, Search, Sun, X } from "lucide-react";
import { useAuth } from "@/components/cf/auth-provider";
import { CommandPalette } from "@/components/cf/command-palette";
import { ButtonLink, ShongketLogo } from "@/components/cf/primitives";
import { usePreferences, type ThemePreference } from "@/components/cf/theme-provider";
import { getDseSessionStatus, type DseClockSnapshot } from "@/lib/market/dse-clock";

const NAV_LINKS = [
  { href: "/markets", label: "Markets" },
  { href: "/screener", label: "Screener" },
  { href: "/disclosures", label: "Disclosures" },
  { href: "/block-trades", label: "Block Trades" },
  { href: "/compare", label: "Compare" },
  { href: "/developers", label: "API" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { locale, setLocale } = usePreferences();
  const [scrolled, setScrolled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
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
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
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
      <header
        className={`sticky top-0 z-40 h-[72px] w-full border-b transition-colors duration-200 ${
          scrolled
            ? "border-[var(--border-100)] bg-[var(--bg-100)]/90 backdrop-blur-md"
            : "border-[var(--border-100)] bg-[var(--bg-100)]"
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href="/" className="shrink-0" onClick={() => setMegaOpen(false)}>
              <ShongketLogo />
            </Link>

            {clock ? (
              <Link
                href="/markets"
                className="hidden xl:inline-flex items-center gap-2 rounded-full border border-[var(--border-100)] bg-[var(--bg-200)] px-3 py-1 font-mono text-[11px] tabular-nums text-[var(--fg-300)] hover:border-[var(--accent-100)]"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    clock.isMarketOpen ? "bg-[var(--delta-up)]" : "bg-[var(--status-amber)]"
                  }`}
                />
                <span className="text-[var(--fg-100)]">
                  {locale === "bn" ? clock.labelBn : clock.label}
                </span>
                <span>·</span>
                <span>{clock.dhakaTimeText}</span>
              </Link>
            ) : null}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => setMegaOpen((p) => !p)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-[var(--fg-300)] hover:text-[var(--fg-100)] cursor-pointer"
            >
              Intelligence
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
            </button>
            {NAV_LINKS.slice(0, 2).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  pathname.startsWith(link.href)
                    ? "bg-[var(--bg-300)] text-[var(--fg-200)]"
                    : "text-[var(--fg-300)] hover:text-[var(--fg-100)]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {NAV_LINKS.slice(5).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  pathname.startsWith(link.href)
                    ? "bg-[var(--bg-300)] text-[var(--fg-200)]"
                    : "text-[var(--fg-300)] hover:text-[var(--fg-100)]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-100)] bg-[var(--bg-200)] px-3 font-mono text-xs text-[var(--fg-300)] hover:border-[var(--accent-100)] hover:text-[var(--fg-100)] cursor-pointer"
              aria-label="Search tickers and tools"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline rounded border border-[var(--border-100)] px-1 py-0.5 text-[10px]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "bn" : "en")}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-100)] px-3 font-mono text-xs text-[var(--fg-300)] hover:border-[var(--accent-100)] hover:text-[var(--fg-100)] cursor-pointer"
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
                  className="hidden sm:inline-flex px-3 text-sm font-medium text-[var(--fg-300)] hover:text-[var(--fg-100)]"
                >
                  Login
                </Link>
                <ButtonLink href="/auth?mode=signup" size="sm" variant="primary" className="hidden sm:inline-flex">
                  Launch Terminal
                </ButtonLink>
              </>
            )}

            <button
              type="button"
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border-100)] text-[var(--fg-100)] cursor-pointer"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mega Menu Panel */}
        {megaOpen ? (
          <div
            className="hidden lg:block border-b border-[var(--border-100)] bg-[var(--bg-content)]"
            onMouseLeave={() => setMegaOpen(false)}
          >
            <div className="mx-auto grid max-w-[1280px] grid-cols-4 divide-x divide-[var(--border-100)] border-x border-dashed border-[var(--border-100)]">
              <div className="p-6">
                <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
                  EDGAR for DSE
                </div>
                <div className="space-y-3">
                  <Link href="/disclosures" onClick={() => setMegaOpen(false)} className="block group">
                    <div className="text-sm font-medium text-[var(--fg-200)] group-hover:text-[var(--accent-100)]">
                      Structured PSI Filings
                    </div>
                    <div className="text-xs text-[var(--fg-300)]">
                      EN/বাংলা disclosures, EPS & audit flags
                    </div>
                  </Link>
                  <Link href="/block-trades" onClick={() => setMegaOpen(false)} className="block group">
                    <div className="text-sm font-medium text-[var(--fg-200)] group-hover:text-[var(--accent-100)]">
                      Block Market Scanner
                    </div>
                    <div className="text-xs text-[var(--fg-300)]">
                      Tk 5 Lakh+ institutional crosses vs LTP
                    </div>
                  </Link>
                </div>
              </div>
              <div className="p-6">
                <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
                  Valuation & Forensic
                </div>
                <div className="space-y-3">
                  <Link href="/company/SQURPHARMA" onClick={() => setMegaOpen(false)} className="block group">
                    <div className="text-sm font-medium text-[var(--fg-200)] group-hover:text-[var(--accent-100)]">
                      Total-Return Dossier
                    </div>
                    <div className="text-xs text-[var(--fg-300)]">
                      Bonus-adjusted & USD real return charts
                    </div>
                  </Link>
                  <Link href="/compare" onClick={() => setMegaOpen(false)} className="block group">
                    <div className="text-sm font-medium text-[var(--fg-200)] group-hover:text-[var(--accent-100)]">
                      Peer & Bank CAMELS Matrix
                    </div>
                    <div className="text-xs text-[var(--fg-300)]">
                      NPL%, CAR%, CASA & cash conversion
                    </div>
                  </Link>
                </div>
              </div>
              <div className="p-6">
                <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
                  Investor Workflows
                </div>
                <div className="space-y-3">
                  <Link href="/terminal/portfolio" onClick={() => setMegaOpen(false)} className="block group">
                    <div className="text-sm font-medium text-[var(--fg-200)] group-hover:text-[var(--accent-100)]">
                      BO Ledger Importer
                    </div>
                    <div className="text-xs text-[var(--fg-300)]">
                      Parse broker CSVs without open CDBL APIs
                    </div>
                  </Link>
                  <Link href="/terminal/tax" onClick={() => setMegaOpen(false)} className="block group">
                    <div className="text-sm font-medium text-[var(--fg-200)] group-hover:text-[var(--accent-100)]">
                      2026–27 NBR Tax Center
                    </div>
                    <div className="text-xs text-[var(--fg-300)]">
                      Tk 50L CGT exemption + 15%/25% WHT
                    </div>
                  </Link>
                </div>
              </div>
              <div className="p-6 bg-[var(--bg-200)]">
                <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
                  Forensic Case Studies
                </div>
                <div className="space-y-2.5 font-mono text-xs">
                  <Link href="/company/BRACBANK" onClick={() => setMegaOpen(false)} className="flex justify-between text-[var(--fg-100)] hover:text-[var(--accent-100)]">
                    <span>BRACBANK</span>
                    <span className="text-[var(--delta-up)]">NPL 2.8%</span>
                  </Link>
                  <Link href="/company/ENVOYTEX" onClick={() => setMegaOpen(false)} className="flex justify-between text-[var(--fg-100)] hover:text-[var(--accent-100)]">
                    <span>ENVOYTEX</span>
                    <span className="text-[var(--delta-up)]">OCF 1.81×</span>
                  </Link>
                  <Link href="/company/BEXIMCO" onClick={() => setMegaOpen(false)} className="flex justify-between text-[var(--fg-100)] hover:text-[var(--accent-100)]">
                    <span>BEXIMCO</span>
                    <span className="text-[var(--delta-down)]">Cat Z Flag</span>
                  </Link>
                  <Link href="/company/1STPRIMFMF" onClick={() => setMegaOpen(false)} className="flex justify-between text-[var(--fg-100)] hover:text-[var(--accent-100)]">
                    <span>1STPRIMFMF</span>
                    <span className="text-[var(--status-amber)]">+144% NAV</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-b border-[var(--border-100)] bg-[var(--bg-100)] px-4 py-4">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-sm px-3 py-2 text-sm font-medium text-[var(--fg-100)] hover:bg-[var(--bg-300)]"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-100)] pt-3">
                <ButtonLink href={user ? "/terminal" : "/auth"} size="sm" variant="primary" className="flex-1">
                  {user ? "Open Terminal" : "Sign In / Demo"}
                </ButtonLink>
                <button
                  type="button"
                  onClick={() => setLocale(locale === "en" ? "bn" : "en")}
                  className="h-9 rounded-full border border-[var(--border-100)] px-3 font-mono text-xs text-[var(--fg-100)] cursor-pointer"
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
    <footer className="w-full border-t border-dashed border-[var(--border-100)] bg-[var(--bg-100)]">
      <div className="mx-auto max-w-[1280px] border-x border-dashed border-[var(--border-100)] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <ShongketLogo />
            <p className="text-xs leading-relaxed text-[var(--fg-300)]">
              Institutional fundamental intelligence, forensic red-flag tracking, and tax analytics for the Dhaka Stock Exchange.
            </p>
            <div className="inline-flex rounded-full border border-[var(--border-100)] bg-[var(--bg-200)] p-1">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  aria-label={`Use ${opt.label} theme`}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    theme === opt.value
                      ? "bg-[var(--bg-300)] text-[var(--fg-200)]"
                      : "text-[var(--fg-300)] hover:text-[var(--fg-100)]"
                  }`}
                >
                  {opt.icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
              Markets
            </div>
            <ul className="space-y-2 text-sm text-[var(--fg-100)]">
              <li><Link href="/markets" className="hover:text-[var(--accent-100)]">Market Pulse & 3D Map</Link></li>
              <li><Link href="/screener" className="hover:text-[var(--accent-100)]">Equity Screener</Link></li>
              <li><Link href="/disclosures" className="hover:text-[var(--accent-100)]">PSI Disclosures</Link></li>
              <li><Link href="/block-trades" className="hover:text-[var(--accent-100)]">Block Market</Link></li>
              <li><Link href="/compare" className="hover:text-[var(--accent-100)]">Peer Compare</Link></li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
              Terminal
            </div>
            <ul className="space-y-2 text-sm text-[var(--fg-100)]">
              <li><Link href="/terminal" className="hover:text-[var(--accent-100)]">Command Center</Link></li>
              <li><Link href="/terminal/portfolio" className="hover:text-[var(--accent-100)]">BO Portfolio Importer</Link></li>
              <li><Link href="/terminal/tax" className="hover:text-[var(--accent-100)]">NBR Tax Center</Link></li>
              <li><Link href="/terminal/alerts" className="hover:text-[var(--accent-100)]">Event Alerts</Link></li>
              <li><Link href="/terminal/billing" className="hover:text-[var(--accent-100)]">Billing & Webhooks</Link></li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
              Developers
            </div>
            <ul className="space-y-2 text-sm text-[var(--fg-100)]">
              <li><Link href="/developers" className="hover:text-[var(--accent-100)]">REST API Sandbox</Link></li>
              <li><Link href="/api/v1/quotes" className="hover:text-[var(--accent-100)]">Quotes Endpoint</Link></li>
              <li><Link href="/api/health" className="hover:text-[var(--accent-100)]">System Health</Link></li>
              <li><Link href="/pricing" className="hover:text-[var(--accent-100)]">Dual-Currency Pricing</Link></li>
            </ul>
          </div>

          <div>
            <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-300)]">
              Legal & Regulatory
            </div>
            <ul className="space-y-2 text-sm text-[var(--fg-100)]">
              <li><Link href="/legal/disclosures" className="hover:text-[var(--accent-100)]">BSEC Non-Advisory</Link></li>
              <li><Link href="/legal/terms" className="hover:text-[var(--accent-100)]">Terms of Service</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-[var(--accent-100)]">Privacy Policy</Link></li>
              <li><Link href="/legal/refunds" className="hover:text-[var(--accent-100)]">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-dashed border-[var(--border-100)] pt-6 text-xs text-[var(--fg-300)] md:flex-row md:items-center md:justify-between">
          <div>
            © {new Date().getFullYear()} Shongket (সংকেত) Capital Market Intelligence. Informational research only — not investment advice under BSEC regulations.
          </div>
          <div className="flex items-center gap-4 font-mono">
            <span>Asia/Dhaka (UTC+6)</span>
            <span>DSE Data Delayed ≥15m unless licensed</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
