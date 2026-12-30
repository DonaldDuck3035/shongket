import type { PortfolioLot, PortfolioTxType, ResidencyStatus } from "@/lib/types";

export interface BrokerParsedLot {
  ticker: string;
  tradeDate: string;
  type: PortfolioTxType;
  quantity: number;
  priceBdt: number;
  commissionRate: number;
  feesBdt: number;
  notes?: string;
}

export interface HoldingSummary {
  ticker: string;
  quantity: number;
  avgCostBdt: number;
  totalCostBdt: number;
  currentPriceBdt: number;
  marketValueBdt: number;
  unrealizedPnlBdt: number;
  unrealizedPnlPct: number;
  realizedGainBdt: number;
  grossDividendsBdt: number;
  dividendWhtBdt: number;
  netDividendsBdt: number;
  bonusSharesReceived: number;
  totalFeesBdt: number;
}

export interface TaxCalculationResult {
  residency: ResidencyStatus;
  totalRealizedGainBdt: number;
  cgtExemptionBdt: number;
  taxableCapitalGainBdt: number;
  capitalGainsTaxRatePct: number;
  capitalGainsTaxBdt: number;
  grossDividendsBdt: number;
  dividendWhtRatePct: number;
  dividendWhtBdt: number;
  totalEstimatedTaxBdt: number;
  sponsorSourceTaxNote: string | null;
  holdings: HoldingSummary[];
  totals: {
    costBasisBdt: number;
    marketValueBdt: number;
    unrealizedPnlBdt: number;
    unrealizedPnlPct: number;
    totalFeesBdt: number;
  };
}

// DSE default statutory transaction cost breakdown (approximate typical retail commission + Laga/CDBL)
export const DEFAULT_COMMISSION_RATE = 0.004; // 0.40%

export function computeFeesBdt(grossAmountBdt: number, commissionRate = DEFAULT_COMMISSION_RATE): number {
  if (grossAmountBdt <= 0) return 0;
  return Number((grossAmountBdt * commissionRate).toFixed(2));
}

export function getDividendWhtRate(residency: ResidencyStatus): number {
  // Income Tax Act 2023 (PwC BD 2026 summary): 15% resident individual, 25% non-resident NRB, 20% corporate
  if (residency === "nrb") return 0.25;
  if (residency === "corporate") return 0.2;
  return 0.15;
}

export function getCapitalGainsExemptionBdt(residency: ResidencyStatus): number {
  // Ordinary individual investors (resident/NRB non-sponsor) enjoy Tk 50 lakh exemption on listed shares.
  if (residency === "corporate" || residency === "sponsor") return 0;
  return 5_000_000;
}

export function calculatePortfolioAndNbrTax(
  lots: PortfolioLot[],
  priceMap: Record<string, number>,
  residency: ResidencyStatus
): TaxCalculationResult {
  const ordered = [...lots].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));

  interface LotQueueItem {
    remainingQty: number;
    costPerShare: number;
  }

  const byTicker = new Map<
    string,
    {
      queue: LotQueueItem[];
      realizedGain: number;
      grossDividends: number;
      bonusShares: number;
      fees: number;
    }
  >();

  const ensureTicker = (ticker: string) => {
    const key = ticker.toUpperCase();
    let entry = byTicker.get(key);
    if (!entry) {
      entry = { queue: [], realizedGain: 0, grossDividends: 0, bonusShares: 0, fees: 0 };
      byTicker.set(key, entry);
    }
    return entry;
  };

  for (const lot of ordered) {
    const state = ensureTicker(lot.ticker);
    if (lot.type === "BUY") {
      const fee = lot.feesBdt > 0 ? lot.feesBdt : computeFeesBdt(lot.quantity * lot.priceBdt, lot.commissionRate);
      const effectiveCost = (lot.quantity * lot.priceBdt + fee) / Math.max(lot.quantity, 1);
      state.queue.push({ remainingQty: lot.quantity, costPerShare: effectiveCost });
      state.fees += fee;
    } else if (lot.type === "BONUS") {
      // Bonus shares carry zero acquisition cash cost and dilute FIFO lot cost basis proportionally.
      const existingQty = state.queue.reduce((acc, item) => acc + item.remainingQty, 0);
      if (existingQty > 0) {
        const totalBasis = state.queue.reduce(
          (acc, item) => acc + item.remainingQty * item.costPerShare,
          0
        );
        const newQty = existingQty + lot.quantity;
        const dilutedCost = totalBasis / newQty;
        for (const item of state.queue) {
          item.costPerShare = dilutedCost;
        }
        state.queue.push({ remainingQty: lot.quantity, costPerShare: dilutedCost });
      } else {
        state.queue.push({ remainingQty: lot.quantity, costPerShare: 0 });
      }
      state.bonusShares += lot.quantity;
    } else if (lot.type === "SELL") {
      const fee = lot.feesBdt > 0 ? lot.feesBdt : computeFeesBdt(lot.quantity * lot.priceBdt, lot.commissionRate);
      const netProceedsPerShare = (lot.quantity * lot.priceBdt - fee) / Math.max(lot.quantity, 1);
      state.fees += fee;
      let toSell = lot.quantity;
      while (toSell > 0 && state.queue.length > 0) {
        const head = state.queue[0];
        const consumed = Math.min(head.remainingQty, toSell);
        state.realizedGain += consumed * (netProceedsPerShare - head.costPerShare);
        head.remainingQty -= consumed;
        toSell -= consumed;
        if (head.remainingQty <= 0.0001) {
          state.queue.shift();
        }
      }
      if (toSell > 0) {
        // Fallback if selling shares not previously recorded
        state.realizedGain += toSell * netProceedsPerShare;
      }
    } else if (lot.type === "DIVIDEND") {
      // priceBdt stores cash dividend per share (e.g., 11.0 for 110% on Tk 10 face value)
      state.grossDividends += lot.quantity * lot.priceBdt;
    }
  }

  const whtRate = getDividendWhtRate(residency);
  const holdings: HoldingSummary[] = [];
  let totalRealizedGainBdt = 0;
  let grossDividendsBdt = 0;
  let totalCostBasis = 0;
  let totalMarketValue = 0;
  let totalFees = 0;

  for (const [ticker, state] of byTicker.entries()) {
    const qty = state.queue.reduce((acc, i) => acc + i.remainingQty, 0);
    const totalCost = state.queue.reduce((acc, i) => acc + i.remainingQty * i.costPerShare, 0);
    const currentPrice = priceMap[ticker] ?? 0;
    const marketValue = qty * currentPrice;
    const unrealizedPnl = marketValue - totalCost;
    const unrealizedPct = totalCost > 0 ? (unrealizedPnl / totalCost) * 100 : 0;
    const wht = state.grossDividends * whtRate;

    totalRealizedGainBdt += state.realizedGain;
    grossDividendsBdt += state.grossDividends;
    totalCostBasis += totalCost;
    totalMarketValue += marketValue;
    totalFees += state.fees;

    holdings.push({
      ticker,
      quantity: Number(qty.toFixed(2)),
      avgCostBdt: qty > 0 ? Number((totalCost / qty).toFixed(2)) : 0,
      totalCostBdt: Number(totalCost.toFixed(2)),
      currentPriceBdt: currentPrice,
      marketValueBdt: Number(marketValue.toFixed(2)),
      unrealizedPnlBdt: Number(unrealizedPnl.toFixed(2)),
      unrealizedPnlPct: Number(unrealizedPct.toFixed(2)),
      realizedGainBdt: Number(state.realizedGain.toFixed(2)),
      grossDividendsBdt: Number(state.grossDividends.toFixed(2)),
      dividendWhtBdt: Number(wht.toFixed(2)),
      netDividendsBdt: Number((state.grossDividends - wht).toFixed(2)),
      bonusSharesReceived: state.bonusShares,
      totalFeesBdt: Number(state.fees.toFixed(2)),
    });
  }

  holdings.sort((a, b) => b.marketValueBdt - a.marketValueBdt);

  const cgtExemptionBdt = getCapitalGainsExemptionBdt(residency);
  const taxableCapitalGainBdt = Math.max(0, totalRealizedGainBdt - cgtExemptionBdt);
  const capitalGainsTaxRatePct = 15;
  const capitalGainsTaxBdt = Number((taxableCapitalGainBdt * 0.15).toFixed(2));
  const dividendWhtBdt = Number((grossDividendsBdt * whtRate).toFixed(2));
  const unrealizedTotal = totalMarketValue - totalCostBasis;

  return {
    residency,
    totalRealizedGainBdt: Number(totalRealizedGainBdt.toFixed(2)),
    cgtExemptionBdt,
    taxableCapitalGainBdt: Number(taxableCapitalGainBdt.toFixed(2)),
    capitalGainsTaxRatePct,
    capitalGainsTaxBdt,
    grossDividendsBdt: Number(grossDividendsBdt.toFixed(2)),
    dividendWhtRatePct: Number((whtRate * 100).toFixed(1)),
    dividendWhtBdt,
    totalEstimatedTaxBdt: Number((capitalGainsTaxBdt + dividendWhtBdt).toFixed(2)),
    sponsorSourceTaxNote:
      residency === "sponsor"
        ? "Income Tax Act 2023 Section 135 applies: upfront source tax applies to sponsor/director share transfers with no Tk 50 lakh exemption."
        : null,
    holdings,
    totals: {
      costBasisBdt: Number(totalCostBasis.toFixed(2)),
      marketValueBdt: Number(totalMarketValue.toFixed(2)),
      unrealizedPnlBdt: Number(unrealizedTotal.toFixed(2)),
      unrealizedPnlPct:
        totalCostBasis > 0 ? Number(((unrealizedTotal / totalCostBasis) * 100).toFixed(2)) : 0,
      totalFeesBdt: Number(totalFees.toFixed(2)),
    },
  };
}

const VALID_TYPES = new Set<PortfolioTxType>(["BUY", "SELL", "BONUS", "DIVIDEND"]);

export function parseBrokerLedgerText(rawText: string): {
  lots: BrokerParsedLot[];
  errors: string[];
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  const lots: BrokerParsedLot[] = [];
  const errors: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    // Skip header row
    if (/^date[,|\t]/i.test(line) || /^trade_date[,|\t]/i.test(line) || /^ticker[,|\t]/i.test(line)) {
      continue;
    }
    const cols = line.split(/[,|\t]/).map((c) => c.trim().replace(/^["']|["']$/g, ""));
    if (cols.length < 4) {
      errors.push(`Line ${i + 1}: expected at least 4 columns (date, ticker, type, qty, price)`);
      continue;
    }

    // Support both (date, ticker, type, qty, price, [comm]) and (ticker, date, type, qty, price)
    let tradeDate = cols[0];
    let ticker = cols[1];
    if (/^[A-Z0-9]{2,14}$/i.test(cols[0]) && /^\d{4}-\d{2}-\d{2}$/.test(cols[1])) {
      ticker = cols[0];
      tradeDate = cols[1];
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(tradeDate)) {
      errors.push(`Line ${i + 1}: invalid ISO date "${tradeDate}" (use YYYY-MM-DD)`);
      continue;
    }

    const typeRaw = cols[2].toUpperCase() as PortfolioTxType;
    if (!VALID_TYPES.has(typeRaw)) {
      errors.push(`Line ${i + 1}: unsupported type "${cols[2]}" (use BUY, SELL, BONUS, DIVIDEND)`);
      continue;
    }

    const qty = Number(cols[3].replace(/,/g, ""));
    const price = cols[4] !== undefined ? Number(cols[4].replace(/[৳$,]/g, "")) : 0;
    const commPct = cols[5] !== undefined ? Number(cols[5].replace(/%/g, "")) : 0.4;

    if (!Number.isFinite(qty) || qty <= 0) {
      errors.push(`Line ${i + 1}: invalid quantity "${cols[3]}"`);
      continue;
    }
    if (!Number.isFinite(price) || price < 0) {
      errors.push(`Line ${i + 1}: invalid price "${cols[4] ?? ""}"`);
      continue;
    }

    const commRate = typeRaw === "BONUS" || typeRaw === "DIVIDEND" ? 0 : Math.min(Math.max(commPct / 100, 0), 0.05);
    const feesBdt = computeFeesBdt(qty * price, commRate);

    lots.push({
      ticker: ticker.toUpperCase().replace(/[^A-Z0-9]/g, ""),
      tradeDate,
      type: typeRaw,
      quantity: qty,
      priceBdt: price,
      commissionRate: commRate,
      feesBdt,
      notes: cols[6] ? cols[6].slice(0, 120) : "Imported from broker confirmation",
    });
  }

  return { lots, errors };
}
