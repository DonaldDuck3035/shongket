# Shongket (সংকেত) — Institutional DSE Capital Markets Intelligence

An enterprise-grade Bangladesh stock market intelligence terminal built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Three.js**, **Tailwind CSS v4**, **Zod**, **Jose**, **Vercel Blob (AES-256-GCM encrypted)**, and **Vercel Custom Metrics**.

Built on a sector-native **Financial Terminal Design System** (`DESIGN.md`) synthesized from **TradingView, Koyfin, Bloomberg, Yahoo Finance, Finviz, and Simply Wall St / Screener.in**, closing the core gaps between Dhaka Stock Exchange (DSE) trackers and Western platforms:

- **Interactive 3D Sector Liquidity Topology (`Three.js`):** Real-time isometric WebGL sector monolith map with Bezier liquidity flow arcs, raycast hover HUD, `IntersectionObserver` pause, and `prefers-reduced-motion` 2D fallback.
- **EDGAR for DSE:** Bilingual English / বাংলা structured PSI disclosures separated into Dividends, EPS, Spot-Market orders, Section 135 sponsor declarations, Audit Notices, and Z-Category flags.
- **Forensic Earnings Quality:** Beneish M-Score, Piotroski F-Score, EPS-vs-Operating-Cash-Flow divergence, Ownership/Float Mix, and Bangladesh Bank CAMELS ratios (`NPL%`, `CAR%`, `CASA`, `NIM`).
- **Bonus-Adjusted Total-Return & FX Charts:** Compare Total Return, Bonus-Adjusted, Raw Price, and **USD Real Return (NRB)** against `DSEX`, `364d T-Bills`, and `Sanchaypatra`.
- **BO Portfolio CSV Importer & 2026–27 NBR Tax Center:** FIFO cost basis with bonus-share dilution, `Tk 50 lakh` individual CGT exemption (`15%` above threshold), corporate `15%` flat CGT, Section 135 sponsor note, and `15%` resident vs `25%` NRB dividend WHT.
- **Enterprise Hardening (8 Pillars):**
  1. **Security:** `src/proxy.ts` CSP/HSTS/X-Frame-Options/Permissions-Policy headers, CSRF origin check, sliding-window rate limits (`429` + `Retry-After`), honeypot bot traps, XSS sanitization, and repository-level Row-Level Security (`RLSContext`) plus PostgreSQL RLS migration (`db/migrations/0001_init_rls.sql`).
  2. **Auth & RBAC:** Salted `scrypt` password hashing, `HS256` JWT sessions backed by server-revocable `jti` device sessions, email verification, password reset, GDPR JSON export, and 5-role RBAC (`free`, `pro_bdt`, `nrb_usd`, `institutional_b2b`, `admin`).
  3. **Billing & Webhooks:** Dual-currency SSLCommerz/bKash (`BDT`) + Stripe (`USD`) architecture with Test/Live mode toggle, proration credits, 7-day trials, failure dunning grace periods, refund entitlement revocation, HMAC-SHA256 webhook verification, and idempotent `webhook_events` deduplication.
  4. **Communications:** Transactional email outbox with RFC 8058 `List-Unsubscribe-Post`, optional Resend API delivery, SPF/DKIM/DMARC DNS checklist, and Web Push Service Worker (`public/sw.js`).
  5. **B2B REST API:** Versioned `/api/v1/{quotes,fundamentals/[ticker],disclosures,block-trades}` with SHA-256 hashed Bearer API keys, CORS, and live `/developers` sandbox.

## Demo Personas (Password: `ShongketDemo2026!`)
Use the **1-Click Demo Switcher** on `/auth`:
- `pro@shongket.bd` — Dhaka Pro Trader (`pro_bdt`)
- `nrb@shongket.bd` — London NRB Investor (`nrb_usd`)
- `desk@motijheelalpha.bd` — Motijheel TREC Research Desk (`institutional_b2b`)
- `free@shongket.bd` — Free Starter Retail (`free`, unverified email)
- `admin@shongket.bd` — Platform Security Admin (`admin`)

## Local Commands
```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

> **Regulatory Notice:** Informational financial analytics only — not investment or tax advice under BSEC regulations. Default quotes are delayed ≥15 minutes unless connected to a licensed DSE data vendor feed.
