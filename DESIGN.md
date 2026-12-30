# DESIGN.md — Shongket (সংকেত) Financial Terminal Design System

Shongket’s design language is synthesized directly from the **most popular global equity research, charting, and stock market intelligence platforms**—built for high-density financial scanning, zero decorative noise, and institutional credibility across Bangladesh’s capital markets (DSE/CSE).

---

## 1. Sector Benchmark Websites & Design Patterns Adopted

| Platform | Category Leadership | Design Patterns Adopted in Shongket |
| :--- | :--- | :--- |
| **TradingView** (`tradingview.com`) | #1 global web charting & market scanning platform | Midnight chart canvas (`#0B0E14` / `#131722`), **Institutional Cobalt (`#2962FF` / `#5B9CF6`)** interactive accent, **Emerald-Teal (`#089981`)** & **Crimson (`#F23645`)** directional semantics, crisp `1px solid` hairline panels (`#242938` dark / `#E0E3EB` light), compact rectangular `6px–8px` buttons, full-pill filter chips. |
| **Koyfin** (`koyfin.com`) | Leading modern "Bloomberg Lite" equity & macro terminal | Multi-panel research grid density, persistent top index/macro ribbon, instant `⌘K` symbol command bar, muted slate column headers (`#787B86`), strict `tabular-nums` alignment across financial statements and peer comps. |
| **Yahoo Finance** (`finance.yahoo.com`) | Highest-traffic global retail stock portal | **Data-first homepage** (live indices, watchlist movers, filings, and sector pulse immediately above the fold—zero loud marketing billboards), scannable quote header with explicit after-hours/delayed session status. |
| **Bloomberg** (`bloomberg.com` / Terminal Web) | Institutional gold standard | Strict color discipline (**spend green and red exclusively on market direction & risk flags**), high-contrast CVD-safe delta readability, zero drop shadows in light mode, disciplined editorial typography for regulatory disclosures. |
| **Finviz** (`finviz.com`) | Gold standard for breadth visualization & stock screening | High-signal visual sector topology/heatmap encoding turnover + free-float size + momentum, compact single-row filter bars positioned tightly above sortable dense tables. |
| **Simply Wall St & Screener.in** | Retail fundamental & South Asian financial analysis leaders | Clear forensic health diagnostics (Beneish M-Score, cash conversion vs. EPS, audit opinion flags, Bank CAMELS), clean 5-year standardized statement tables, effortless dark/light mode parity. |

---

## 2. Semantic Color Tokens (`src/app/globals.css`)

### Primary Brand & Directional Semantics (Shared Across Dark & Light)
| Token | Value | Strict Usage Rule |
| :--- | :--- | :--- |
| `--accent-100` | `#2962ff` | Primary action buttons, active tabs, selected ticker links, focus rings, primary chart line |
| `--accent-200` | `#5b9cf6` (dark) / `#1e53e5` (light) | Hover accent & high-contrast interactive blue on dark panels |
| `--accent-soft` | `rgba(41, 98, 255, 0.14)` | Subtle active row tint & active chip background |
| `--light-foreground` | `#ffffff` | Ink on primary cobalt buttons |
| `--delta-up` | `#089981` | **Direction & health only:** price gains, positive OCF, clean unqualified audits, accumulation |
| `--delta-down` | `#f23645` | **Direction & risk only:** price losses, Z-category risk, qualified audits, failed payments |
| `--status-amber` | `#f59e0b` | Delayed feed notices (`≥15m`), Spot Market, Emphasis-of-Matter, dunning grace |
| `--status-blue` | `#5b9cf6` | Benchmark overlays (`DSEX`), informational filings, institutional metadata |

### Dark Theme (Default — Midnight Terminal: `:root, [data-theme="dark"]`)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--bg-100` | `#0b0e14` | Primary terminal page canvas |
| `--bg-200` | `#0f131c` | Top market tape, sidebar, table headers, secondary bands |
| `--bg-content` | `#131722` | Signature TradingView chart & data card surface |
| `--bg-300` | `#1c2230` | Elevated controls, active hover row, theme toggle surface |
| `--fg-100` | `#d1d4dc` | Primary data & body text |
| `--fg-200` | `#f3f6fb` | High-contrast display numbers, ticker symbols, headings |
| `--fg-300` | `#787b86` | Secondary labels, timestamps, column metadata |
| `--border-100` | `#242938` | Crisp `1px solid` panel dividers & table rules |
| `--border-200` | `#363c4e` | Active borders & focused control outlines |

### Light Theme (Clinical Research Paper: `[data-theme="light"]`)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--bg-100` | `#ffffff` | Primary light canvas |
| `--bg-200` | `#f8f9fd` | Top tape, sidebar, secondary bands |
| `--bg-content` | `#f3f5f9` | Data cards & summary blocks |
| `--bg-300` | `#e7ebf3` | Row hover & active muted pills |
| `--fg-100` | `#131722` | Primary text (16.5:1 contrast on `#ffffff`) |
| `--fg-200` | `#0b0e14` | Strong headings & key figures |
| `--fg-300` | `#5d606b` | Metadata & muted captions (`>= 5.9:1`) |
| `--border-100` | `#e0e3eb` | Crisp `1px solid` rules |
| `--border-200` | `#c5cad6` | Focused input & active panel borders |

---

## 3. Typography & Numeric Precision

- **UI & Editorial Sans (`--font-inter`):** **`Inter`** (`400`, `500`, `600`, `700`) — universal financial web standard across Koyfin, Fey, and modern equity terminals.
- **Financial Monospace (`--font-jetbrains-mono`):** **`JetBrains Mono`** (`400`, `500`, `600`) for tickers, prices, deltas, ratios, API payloads, tax schedules, and timestamps.
- **Bengali Script (`--font-noto-bengali`):** **`Noto Sans Bengali`** (`400`, `500`, `600`) for authentic বাংলা DSE PSI disclosures.
- **Strict Tabular Figures:** Every numeric quote, percentage delta, financial statement cell, and chart axis enforces `font-variant-numeric: tabular-nums`.
- **Clean Headlines:** No ALL-CAPS decorative eyebrow pills above headlines. Tight, high-signal headings (`-0.02em` tracking) paired directly with actionable data controls.

---

## 4. Layout, Geometry & Visual Discipline

- **Max Container Width:** `max-w-[1360px]` (wider terminal viewport like TradingView & Koyfin so multi-column screener tables, 3D sector maps, and 5-year financials breathe comfortably without crowding).
- **Crisp Solid Rules (No Dashed Rails, No Decorative Dot Matrices):** Panels and page sections separate via clean `1px solid var(--border-100)` hairlines.
- **Geometry Scale:**
  - Data panels, charts, tables, cards: **`rounded-lg` (`8px`)**
  - Buttons, inputs, segmented control tracks: **`rounded-md` (`6px`)** (TradingView/Koyfin crisp action geometry)
  - Category filter chips & status badges: **`rounded-full`**
- **Navigation Chrome (`60px`):** Compact TradingView/Koyfin bar with logo left, prominent inline **`Search tickers, filings, or tools… ⌘K`** input, concise market links (`Markets`, `Screener`, `Disclosures`, `Blocks`, `Compare`, `API`, `Pricing`), live `Asia/Dhaka` session status, EN/বাং switcher, and Cobalt Blue primary CTA right.
- **3D & Motion:**
  - `<DseMarketTopology3D />`: Midnight-navy WebGL grid (`#131722`) with `#089981` gain / `#f23645` loss monolith caps, `#2962ff` cobalt inter-sector liquidity pulse arcs, raycasted hover HUD, `IntersectionObserver` pause, and automatic 2D grid fallback on `prefers-reduced-motion`.
  - Fast mechanical `150ms` transitions; zero distracting marquee gimmicks or neon borders.
