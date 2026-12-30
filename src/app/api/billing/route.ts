import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { getAuthenticatedContext } from "@/lib/auth";
import {
  calculateProrationCredit,
  PLAN_CATALOG,
  processVerifiedBillingWebhook,
} from "@/lib/billing";
import { listInvoicesRls, loadDb, persistDb } from "@/lib/db";
import { isLiveSslCommerzConfigured, isLiveStripeConfigured } from "@/lib/env";
import { verifyCsrfOrigin } from "@/lib/security";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("checkout"),
    plan: z.enum(["pro_bdt", "nrb_usd", "institutional_b2b"]),
  }),
  z.object({
    action: z.literal("start_trial"),
    plan: z.enum(["pro_bdt", "nrb_usd", "institutional_b2b"]),
  }),
  z.object({
    action: z.literal("simulate_failure"),
  }),
  z.object({
    action: z.literal("request_refund"),
    invoiceId: z.string().optional(),
  }),
  z.object({
    action: z.literal("toggle_mode"),
    mode: z.enum(["test", "live"]),
  }),
]);

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const db = await loadDb();
  const invoices = await listInvoicesRls(ctx.rls);
  const webhooks =
    ctx.user.role === "admin"
      ? db.webhookEvents.slice(0, 30)
      : db.webhookEvents.filter((w) => w.payloadSummary.includes(ctx.org.id)).slice(0, 20);

  return NextResponse.json({
    org: ctx.org,
    catalog: Object.values(PLAN_CATALOG),
    invoices,
    webhooks,
    liveGateways: {
      stripeConfigured: isLiveStripeConfigured(),
      sslcommerzConfigured: isLiveSslCommerzConfigured(),
    },
  });
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid billing request" }, { status: 400 });
  }

  if (parsed.data.action === "toggle_mode") {
    const db = await loadDb();
    const org = db.organizations.find((o) => o.id === ctx.org.id);
    if (!org) return NextResponse.json({ error: "Org not found" }, { status: 404 });
    if (
      parsed.data.mode === "live" &&
      !isLiveStripeConfigured() &&
      !isLiveSslCommerzConfigured()
    ) {
      return NextResponse.json(
        {
          error:
            "Live payment gateway keys (STRIPE_SECRET_KEY or SSLCOMMERZ_STORE_PASSWD) are not configured in environment variables. Staying in Test Mode.",
        },
        { status: 400 }
      );
    }
    org.billingMode = parsed.data.mode;
    org.updatedAt = new Date().toISOString();
    await persistDb(db);
    return NextResponse.json({ ok: true, billingMode: org.billingMode });
  }

  const eventId = `evt_${crypto.randomBytes(8).toString("hex")}`;

  if (parsed.data.action === "checkout") {
    const target = PLAN_CATALOG[parsed.data.plan];
    const proration = calculateProrationCredit(ctx.org.plan, target.id);
    const gross = target.currency === "BDT" ? target.priceBdtMonthly : target.priceUsdMonthly;
    const netAmount = Math.max(0, Number((gross - proration).toFixed(2)));
    const result = await processVerifiedBillingWebhook({
      eventId,
      eventType: ctx.org.plan !== "free" && ctx.org.plan !== target.id ? "subscription.upgraded" : "checkout.completed",
      gateway: target.gateway,
      orgId: ctx.org.id,
      userId: ctx.user.id,
      plan: target.id,
      amount: netAmount,
      currency: target.currency,
      prorationCredit: proration,
    });
    metric("billing.checkout", 1, { outcome: "success", plan: target.id });
    return NextResponse.json({ ok: true, eventId, ...result });
  }

  if (parsed.data.action === "start_trial") {
    const target = PLAN_CATALOG[parsed.data.plan];
    const result = await processVerifiedBillingWebhook({
      eventId,
      eventType: "trial.started",
      gateway: target.gateway,
      orgId: ctx.org.id,
      userId: ctx.user.id,
      plan: target.id,
      amount: 0,
      currency: target.currency,
    });
    return NextResponse.json({ ok: true, eventId, ...result });
  }

  if (parsed.data.action === "simulate_failure") {
    const planDef = PLAN_CATALOG[ctx.org.plan === "free" ? "pro_bdt" : ctx.org.plan];
    const result = await processVerifiedBillingWebhook({
      eventId,
      eventType: "invoice.payment_failed",
      gateway: planDef.gateway,
      orgId: ctx.org.id,
      userId: ctx.user.id,
      plan: ctx.org.plan,
      amount: planDef.currency === "BDT" ? planDef.priceBdtMonthly : planDef.priceUsdMonthly,
      currency: planDef.currency,
    });
    return NextResponse.json({ ok: true, eventId, ...result });
  }

  const result = await processVerifiedBillingWebhook({
    eventId,
    eventType: "charge.refunded",
    gateway: PLAN_CATALOG[ctx.org.plan].gateway,
    orgId: ctx.org.id,
    userId: ctx.user.id,
    plan: "free",
    amount: 0,
    currency: PLAN_CATALOG[ctx.org.plan].currency,
    invoiceId: parsed.data.invoiceId,
  });
  return NextResponse.json({ ok: true, eventId, ...result });
}
