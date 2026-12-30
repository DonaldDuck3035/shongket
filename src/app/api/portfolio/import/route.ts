import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedContext } from "@/lib/auth";
import { appendAuditLog, loadDb, persistDb } from "@/lib/db";
import { parseBrokerLedgerText } from "@/lib/market/tax-engine";
import { sanitizeText, verifyCsrfOrigin } from "@/lib/security";

const importSchema = z.object({
  rawText: z.string().min(5).max(50_000),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Paste CSV or broker ledger text to import." }, { status: 400 });
  }

  const { lots, errors } = parseBrokerLedgerText(parsed.data.rawText);
  if (lots.length === 0) {
    return NextResponse.json(
      { error: "No valid transactions parsed.", errors },
      { status: 400 }
    );
  }

  const maxBatch = ctx.user.role === "free" ? 5 : 250;
  const accepted = lots.slice(0, maxBatch);

  const db = await loadDb();
  const now = new Date().toISOString();
  const created = accepted.map((item) => ({
    id: `lot_${crypto.randomBytes(6).toString("hex")}`,
    userId: ctx.user.id,
    orgId: ctx.org.id,
    ticker: item.ticker,
    tradeDate: item.tradeDate,
    type: item.type,
    quantity: item.quantity,
    priceBdt: item.priceBdt,
    commissionRate: item.commissionRate,
    feesBdt: item.feesBdt,
    source: "csv_import" as const,
    notes: item.notes ? sanitizeText(item.notes, 120) : "Imported",
    createdAt: now,
  }));

  db.portfolioLots.unshift(...created);
  await persistDb(db);

  await appendAuditLog({
    orgId: ctx.org.id,
    userId: ctx.user.id,
    action: "portfolio.csv_imported",
    resource: `lots:${created.length}`,
    outcome: "allow",
  });

  return NextResponse.json({
    importedCount: created.length,
    truncatedByTier: lots.length > maxBatch,
    errors,
  });
}
