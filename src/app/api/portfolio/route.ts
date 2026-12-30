import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedContext } from "@/lib/auth";
import {
  deletePortfolioLotRls,
  listPortfolioLotsRls,
  loadDb,
  persistDb,
  RLSViolationError,
} from "@/lib/db";
import { getMarketSnapshot, getPriceMapSync } from "@/lib/market/dse-feed";
import { calculatePortfolioAndNbrTax, computeFeesBdt } from "@/lib/market/tax-engine";
import { sanitizeText, verifyCsrfOrigin } from "@/lib/security";

const lotSchema = z.object({
  ticker: z.string().min(2).max(16),
  tradeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum(["BUY", "SELL", "BONUS", "DIVIDEND"]),
  quantity: z.number().positive().max(10_000_000),
  priceBdt: z.number().min(0).max(1_000_000),
  commissionRate: z.number().min(0).max(0.05).default(0.004),
  notes: z.string().max(160).optional(),
});

export async function GET(request: NextRequest) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const overrideResidency = searchParams.get("residency");
  const residency =
    overrideResidency === "resident" ||
    overrideResidency === "nrb" ||
    overrideResidency === "corporate" ||
    overrideResidency === "sponsor"
      ? overrideResidency
      : ctx.user.residency;

  const [lots, snapshot] = await Promise.all([
    listPortfolioLotsRls(ctx.rls),
    getMarketSnapshot(),
  ]);
  const priceMap = getPriceMapSync(snapshot.securities);
  const summary = calculatePortfolioAndNbrTax(lots, priceMap, residency);

  return NextResponse.json({
    lots,
    summary,
    usdBdt: snapshot.macro.usdBdt,
  });
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = lotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid lot data", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = await loadDb();
  const isCashTx = parsed.data.type === "BUY" || parsed.data.type === "SELL";
  const commRate = isCashTx ? parsed.data.commissionRate : 0;
  const lot = {
    id: `lot_${crypto.randomBytes(6).toString("hex")}`,
    userId: ctx.user.id,
    orgId: ctx.org.id,
    ticker: sanitizeText(parsed.data.ticker, 16).toUpperCase().replace(/[^A-Z0-9]/g, ""),
    tradeDate: parsed.data.tradeDate,
    type: parsed.data.type,
    quantity: parsed.data.quantity,
    priceBdt: parsed.data.priceBdt,
    commissionRate: commRate,
    feesBdt: isCashTx ? computeFeesBdt(parsed.data.quantity * parsed.data.priceBdt, commRate) : 0,
    source: "manual" as const,
    notes: parsed.data.notes ? sanitizeText(parsed.data.notes, 160) : undefined,
    createdAt: new Date().toISOString(),
  };

  db.portfolioLots.unshift(lot);
  await persistDb(db);
  return NextResponse.json({ lot }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const lotId = new URL(request.url).searchParams.get("id");
  if (!lotId) return NextResponse.json({ error: "Missing ?id=" }, { status: 400 });

  try {
    await deletePortfolioLotRls(ctx.rls, lotId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof RLSViolationError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Lot not found" }, { status: 404 });
  }
}
