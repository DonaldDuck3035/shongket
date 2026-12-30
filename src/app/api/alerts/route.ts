import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedContext } from "@/lib/auth";
import {
  deleteAlertRuleRls,
  listAlertRulesRls,
  loadDb,
  persistDb,
  RLSViolationError,
} from "@/lib/db";
import { sanitizeText, verifyCsrfOrigin } from "@/lib/security";

const createSchema = z.object({
  ticker: z.string().min(2).max(16),
  condition: z.enum([
    "PRICE_ABOVE",
    "PRICE_BELOW",
    "PSI_DIVIDEND",
    "PSI_EPS",
    "BLOCK_TRADE_5L",
    "INSIDER_FILING",
    "Z_CATEGORY_RISK",
  ]),
  thresholdValue: z.number().nullable().optional(),
  channels: z.array(z.enum(["in_app", "email", "web_push", "telegram"])).min(1),
});

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const alerts = await listAlertRulesRls(ctx.rls);
  return NextResponse.json({ alerts });
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid alert rule" }, { status: 400 });
  }

  const existing = await listAlertRulesRls(ctx.rls);
  if (ctx.user.role === "free" && existing.length >= 2) {
    return NextResponse.json(
      { error: "Free plan allows up to 2 alert rules. Upgrade to Pro Investor for unlimited multi-channel alerts." },
      { status: 403 }
    );
  }

  const db = await loadDb();
  const rule = {
    id: `alt_${crypto.randomBytes(6).toString("hex")}`,
    userId: ctx.user.id,
    orgId: ctx.org.id,
    ticker: sanitizeText(parsed.data.ticker, 16).toUpperCase().replace(/[^A-Z0-9]/g, ""),
    condition: parsed.data.condition,
    thresholdValue: parsed.data.thresholdValue ?? null,
    channels: parsed.data.channels,
    active: true,
    lastTriggeredAt: null,
    createdAt: new Date().toISOString(),
  };

  db.alertRules.unshift(rule);
  await persistDb(db);
  return NextResponse.json({ alert: rule }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing ?id=" }, { status: 400 });
  try {
    await deleteAlertRuleRls(ctx.rls, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof RLSViolationError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }
}
