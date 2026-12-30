# DESIGN.md — Shongket (সংকেত) Warm Obsidian Institutional Design System

Shongket carries over the **Warm Obsidian Technical Editorial** design language established in our sister Bangladesh infrastructure platform (`TraceRail`), adapted specifically for institutional Dhaka Stock Exchange (DSE) equity research, forensic fundamentals, and high-density quantitative workflows.

---

## 1. Visual Direction & Anti-Cliché Rules

- **Warm Obsidian, Never Cold Slate:** Dark mode (default) anchors on `#151414` charcoal canvas with `#f0e3de` warm bone typography. Light mode flips cleanly to `#ffffff` archival paper with `#262626` charcoal ink.
- **Blueprint Precision × Guide Rails:** Content sits inside a `max-w-[1280px]` container framed by vertical `1px dashed` guide rails (`--border-100`), divided by horizontal dashed seams punctuated by crisp `8px × 8px` hollow square intersection nodes.
- **Focal Vermilion-Orange (`#ff5e1f`):** Reserved strictly for primary CTAs, active segmented pill indicators, full-bleed hero/closing banners, the active card edge indicator (`3px`), and one accent card per bento group.
- **No AI Slop / Forbidden Tropes:**
  - **NO eyebrow / kicker labels** or pulsing biscuit badges above H1/H2/section headlines. Headlines stand cleanly on their own.
  - **NO purple-on-dark** gradients or neon glows.
  - **NO CSS gradient text** on headline keywords.
  - **NO over-nested drop-shadowed cards**. Depth is communicated through flat `1px` hairlines, subtle halftone dot-matrix bands, and tonal surface shifts (`--bg-100` → `--bg-200` → `--bg-content` → `--bg-300`).

---

## 2. Semantic Color Tokens (`src/app/globals.css`)

### Brand & Focal
| Token | Value | Role |
| :--- | :--- | :--- |
| `--accent-100` | `#ff5e1f` | Primary CTA fill, active pill, hero banner |
| `--accent-200` | `#ff7038` | Hover accent |
| `--light-foreground` | `#fffbf5` | Ink on orange & inverted pills |
| `--accent-glow` | `oklch(81.5% 0.197 76)` | Warm amber radial bloom inside orange banners |

### Dark Theme (Default: `:root, [data-theme="dark"]`)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--bg-100` | `#151414` | Primary canvas |
| `--bg-200` | `#191817` | Secondary section bands |
| `--bg-content` | `#1a1a1a` | Code panels, terminal cards, inner frames |
| `--bg-300` | `#2a2927` | Active toggle surface, row hover |
| `--fg-100` | `#f0e3de` | Primary copy (warm bone) |
| `--fg-200` | `#fffbf5` | High-contrast display headings & key figures |
| `--fg-300` | `#a3a3a3` | Muted labels (`>= 6.1:1` on `#151414`) |
| `--border-100` | `rgba(240, 227, 222, 0.14)` | Dashed guide rails & hairlines |
| `--border-200` | `rgba(240, 227, 222, 0.36)` | Corner nodes & active borders |

### Light Theme (`[data-theme="light"]`)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--bg-100` | `#ffffff` | Primary archival paper canvas |
| `--bg-200` | `#fdfdfc` | Subtle alternate band |
| `--bg-content` | `#f9f7f6` | Inner panels & tables |
| `--bg-300` | `#f4f1ef` | Active toggle pill & hover surface |
| `--fg-100` | `#262626` | Primary copy |
| `--fg-200` | `#151414` | Display headings & figures |
| `--fg-300` | `#666360` | Muted labels (`>= 5.8:1` on `#ffffff`) |
| `--border-100` | `#e5e2df` | Dashed guide rails & hairlines |
| `--border-200` | `#c4bfba` | Corner nodes & active borders |

### Colorblind-Safe Financial Delta & Status Tokens
| Token | Dark Value | Light Value | Financial Role |
| :--- | :--- | :--- | :--- |
| `--delta-up` | `oklch(72% 0.16 163.225)` | `oklch(48% 0.15 163.225)` | Gains, positive cash flow, clean audits, `PASS` |
| `--delta-down` | `oklch(64% 0.22 25.331)` | `oklch(50% 0.22 25.331)` | Declines, Z-category risk, qualified audit, `FLAG` |
| `--status-amber` | `oklch(81% 0.17 78)` | `oklch(56% 0.16 62)` | Spot market, delayed feed, past-due grace, `WARN` |
| `--status-blue` | `oklch(70.7% 0.165 254.624)` | `oklch(52% 0.22 262.881)` | Block trades, institutional signals, benchmark overlay |

---

## 3. Typography & Bilingual Script Support

- **Primary Sans (`--font-geist`):** `Geist` (`400`, `500`, `600`, `700`).
- **Technical Mono (`--font-geist-mono`):** `Geist Mono` (`400`, `500`) for tickers, prices, deltas, financial statements, API snippets, tax figures, and timestamps.
- **Bengali Script (`--font-noto-bengali`):** `Noto Sans Bengali` (`400`, `500`, `600`) for authentic বাংলা PSI corporate disclosures and UI toggle copy.
- **Strict Tabular Figures:** Every numeric quote, table cell, chart axis, P/E multiple, NPL%, and BDT/USD amount **must** apply `.tabular-nums` (`font-variant-numeric: tabular-nums`).

| Role | Mobile | Desktop | Line Height | Tracking | Weight |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **H1 (Hero)** | `2.375rem` | `3.5rem–4rem` | `0.99` | `-0.025em` | `500` (`600` mobile) |
| **H2 (Section)** | `1.875rem` | `3rem` | `1.02` | `-0.025em` | `500` |
| **H3 (Sub-section)** | `1.5rem` | `2rem` | `1.08` | `-0.02em` | `500` |
| **Table / Quote Cell** | `0.8125rem` | `0.875rem` | `1.3` | `0` | `500` (`mono tabular-nums`) |
| **Body (`p`)** | `0.9375rem` | `1.0625rem` | `1.5` | `-0.005em` | `400` |

---

## 4. Radii, Structural Components & Motion

- **Radii:** Structural panels/tables `rounded-sm` (`4px`) · Hero/closing orange banners `rounded-2xl` (`16px`) · Buttons, segmented tabs, pills `rounded-full` · Guide-rail nodes `rounded-[1px]`.
- **Guide Rails (`<GuideRail>`):** Dashed horizontal + vertical boundaries with hollow square intersection nodes.
- **Header (`72px`):** Brand mark left · mega-menu center (`Markets`, `Intelligence`, `Developers`, `Pricing`) · live `Asia/Dhaka` session status, `⌘K` palette button, EN/বাং toggle, Login / Terminal CTA right. Collapses cleanly on scroll.
- **Purposeful 3D & Motion:**
  - `<DseMarketTopology3D />`: Interactive GPU-rendered Three.js monolith sector map with warm `#ff5e1f` rim lighting, Bezier liquidity pulses, pointer parallax, raycast hover HUD, `IntersectionObserver` pause, full `.dispose()` cleanup, and an automatic 2D isometric SVG fallback for WebGL-restricted or `prefers-reduced-motion` clients.
  - Mechanical `160–220ms` `cubic-bezier(0.2, 0.8, 0.2, 1)` transitions, press feedback `active:scale-[0.98]`, and a single centerpiece conic-gradient beam frame (`.cf-beam-frame`) on featured analytics.
  - All animations respect `@media (prefers-reduced-motion: reduce)`.

---

## 5. Financial Data Visualization Rules

- Every price quote displays an explicit freshness/source badge (`DELAYED 15M`, `LIVE DSE`, or `CACHED SNAPSHOT` + `BST` timestamp) and DSE session status (`CONTINUOUS TRADING`, `POST-CLOSE VWAP`, `WEEKEND FREEZE`).
- Charts allow toggling **Raw Price** vs **Bonus-Adjusted** vs **Total Return (Div Reinvested)** vs **USD Real Return (NRB)** so investors never fall for bonus-share dilution illusions common on legacy BD trackers.
- Sticky left ticker columns on all mobile-scrollable screener and 10-year financial statement tables.
