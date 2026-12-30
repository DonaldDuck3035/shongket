import { metric } from "@vercel/functions";
import { getDhakaParts } from "@/lib/market/dse-clock";
import {
  buildSectorSummaries,
  DSE_SECURITIES,
  SEED_BLOCK_TRADES,
  SEED_MACRO,
  SEED_PSI_DISCLOSURES,
} from "@/lib/market/seed-dse";
import type {
  BlockTrade,
  DseSecurity,
  MacroBenchmarks,
  PsiDisclosure,
  SectorSummary,
} from "@/lib/types";

interface CachedMarketSnapshot {
  fetchedAtMs: number;
  securities: DseSecurity[];
  sectors: SectorSummary[];
  macro: MacroBenchmarks;
  disclosures: PsiDisclosure[];
  blockTrades: BlockTrade[];
}

const CACHE_TTL_MS = 60_000;
let memoryCache: CachedMarketSnapshot | null = null;

function buildFallbackSnapshot(): CachedMarketSnapshot {
  const dhaka = getDhakaParts();
  return {
    fetchedAtMs: Date.now(),
    securities: DSE_SECURITIES,
    sectors: buildSectorSummaries(DSE_SECURITIES),
    macro: {
      ...SEED_MACRO,
      source: "cached_snapshot",
      asOfBst: `${dhaka.dateIso} ${dhaka.timeText}`,
      isDelayed: true,
      delayMinutes: 15,
    },
    disclosures: SEED_PSI_DISCLOSURES,
    blockTrades: SEED_BLOCK_TRADES,
  };
}

export async function getMarketSnapshot(): Promise<CachedMarketSnapshot> {
  if (memoryCache && Date.now() - memoryCache.fetchedAtMs < CACHE_TTL_MS) {
    return memoryCache;
  }

  const startedAt = performance.now();
  try {
    // Fast bounded probe against public DSE endpoint; degrades gracefully without blocking SSR.
    const res = await fetch("https://www.dse.com.bd/api/market/summary", {
      signal: AbortSignal.timeout(2500),
      headers: { Accept: "application/json", "User-Agent": "ShongketIntelligence/1.0" },
      next: { revalidate: 60 },
    });

    if (res.ok) {
      const payload = (await res.json()) as Record<string, unknown>;
      const dhaka = getDhakaParts();
      const snapshot = buildFallbackSnapshot();
      // Merge live index header numbers if schema matches
      if (typeof payload.dsex === "number" && Number.isFinite(payload.dsex)) {
        snapshot.macro.dsex.value = payload.dsex;
        snapshot.macro.source = "live_dse";
        snapshot.macro.isDelayed = false;
        snapshot.macro.delayMinutes = 0;
        snapshot.macro.asOfBst = `${dhaka.dateIso} ${dhaka.timeText}`;
      }
      memoryCache = snapshot;
      metric("dse.feed_fetch", 1, { outcome: snapshot.macro.source });
      metric("dse.feed_duration_ms", Math.round(performance.now() - startedAt), {
        outcome: "ok",
      });
      return snapshot;
    }

    metric("dse.feed_fetch", 1, { outcome: "fallback_status" });
  } catch {
    metric("dse.feed_fetch", 1, { outcome: "fallback_timeout" });
  } finally {
    metric("dse.feed_duration_ms", Math.round(performance.now() - startedAt), {
      outcome: "settled",
    });
  }

  const fallback = buildFallbackSnapshot();
  memoryCache = fallback;
  return fallback;
}

export async function getSecurityByTicker(ticker: string): Promise<DseSecurity | null> {
  const snapshot = await getMarketSnapshot();
  const normalized = ticker.trim().toUpperCase();
  return snapshot.securities.find((s) => s.ticker === normalized) ?? null;
}

export function getPriceMapSync(securities: DseSecurity[] = DSE_SECURITIES): Record<string, number> {
  const map: Record<string, number> = {};
  for (const s of securities) {
    map[s.ticker] = s.ltp;
  }
  return map;
}
