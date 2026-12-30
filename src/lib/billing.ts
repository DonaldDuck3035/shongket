import crypto from "crypto";
import { appendAuditLog, loadDb, persistDb } from "@/lib/db";
import { sendTransactionalEmail } from "@/lib/comms";
import type { CurrencyCode, InvoiceRecord, PaymentGateway, PlanTier, UserRole } from "@/lib/types";

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  priceBdtMonthly: number;
  priceUsdMonthly: number;
  gateway: PaymentGateway;
  currency: CurrencyCode;
  badge?: string;
  description: string;
  features: string[];
  roleGranted: UserRole;
}

export const PLAN_CATALOG: Record<PlanTier, PlanDefinition> = {
  free: {
    id: "free",
    name: "Retail Starter",
    priceBdtMonthly: 0,
    priceUsdMonthly: 0,
    gateway: "sslcommerz_bkash",
    currency: "BDT",
    description: "Essential DSE screener, delayed quotes, and structured company snapshots.",
    features: [
      "15-minute delayed DSE quotes & session clock",
      "Multi-factor screener across flagship tickers",
      "Last 3 years of standardized financials",
      "Up to 1 BO portfolio import & 2 basic alerts",
    ],
    roleGranted: "free",
  },
  pro_bdt: {
    id: "pro_bdt",
    name: "Pro Investor",
    priceBdtMonthly: 499,
    priceUsdMonthly: 5,
    gateway: "sslcommerz_bkash",
    currency: "BDT",
    badge: "bKash / Nagad",
    description: "For active Dhaka traders needing forensic flags, tax lots, and instant alerts.",
    features: [
      "Full bonus-adjusted & total-return charts",
      "Unlimited broker confirmation CSV/text imports",
      "2026–27 NBR Tax Center (Tk 50L exemption + 15%)",
      "Push, Email & Telegram PSI / Block-Trade alerts",
    ],
    roleGranted: "pro_bdt",
  },
  nrb_usd: {
    id: "nrb_usd",
    name: "NRB Global",
    priceBdtMonthly: 2290,
    priceUsdMonthly: 19,
    gateway: "stripe",
    currency: "USD",
    badge: "Stripe USD/GBP",
    description: "Built for Non-Resident Bangladeshis & frontier analysts tracking real USD returns.",
    features: [
      "USD/BDT FX-adjusted real total-return mode",
      "Bilingual EN/বাংলা AI-structured PSI summaries",
      "25% NRB dividend WHT & Section 135 tracker",
      "Full forensic Beneish M-Score & qualified audit alerts",
    ],
    roleGranted: "nrb_usd",
  },
  institutional_b2b: {
    id: "institutional_b2b",
    name: "Institutional Desk",
    priceBdtMonthly: 59000,
    priceUsdMonthly: 490,
    gateway: "stripe",
    currency: "USD",
    badge: "TREC & Funds",
    description: "White-label research tools, REST Data API keys, and audit-grade SLA for desks.",
    features: [
      "REST Data API keys (quotes, fundamentals, PSI, blocks)",
      "Up to 15 research analyst seats with RBAC",
      "Bank CAMELS & sector peer benchmarking exports",
      "Immutable security audit trail & dedicated SLA",
    ],
    roleGranted: "institutional_b2b",
  },
};

export function calculateProrationCredit(currentPlan: PlanTier, targetPlan: PlanTier): number {
  if (currentPlan === "free" || currentPlan === targetPlan) return 0;
  const currentUsd = PLAN_CATALOG[currentPlan].priceUsdMonthly;
  const targetUsd = PLAN_CATALOG[targetPlan].priceUsdMonthly;
  if (targetUsd <= currentUsd) return 0;
  // Assume ~50% remaining billing cycle credit in sandbox proration calculator
  const targetCurrency = PLAN_CATALOG[targetPlan].currency;
  if (targetCurrency === "BDT") {
    return Math.round(PLAN_CATALOG[currentPlan].priceBdtMonthly * 0.5);
  }
  return Number((currentUsd * 0.5).toFixed(2));
}

export interface BillingWebhookPayload {
  eventId: string;
  eventType:
    | "checkout.completed"
    | "trial.started"
    | "subscription.upgraded"
    | "invoice.payment_failed"
    | "charge.refunded";
  gateway: PaymentGateway;
  orgId: string;
  userId: string;
  plan: PlanTier;
  amount: number;
  currency: CurrencyCode;
  prorationCredit?: number;
  invoiceId?: string;
}

export async function processVerifiedBillingWebhook(
  payload: BillingWebhookPayload
): Promise<{ deduplicated: boolean; status: string; invoice?: InvoiceRecord }> {
  const db = await loadDb();

  // Strict idempotency guard
  const existing = db.webhookEvents.find((e) => e.eventId === payload.eventId);
  if (existing) {
    return { deduplicated: true, status: "already_processed" };
  }

  const org = db.organizations.find((o) => o.id === payload.orgId);
  const user = db.users.find((u) => u.id === payload.userId);
  if (!org || !user) {
    throw new Error("Target organization or user not found for webhook");
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86_400_000).toISOString();
  let createdInvoice: InvoiceRecord | undefined;

  if (payload.eventType === "checkout.completed" || payload.eventType === "subscription.upgraded") {
    org.plan = payload.plan;
    org.subscriptionStatus = "active";
    org.trialEndsAt = null;
    org.dunningGraceUntil = null;
    org.validUntil = daysFromNow(30);
    org.updatedAt = nowIso;
    if (user.role !== "admin") {
      user.role = PLAN_CATALOG[payload.plan].roleGranted;
    }

    createdInvoice = {
      id: `inv_${crypto.randomBytes(5).toString("hex")}`,
      orgId: org.id,
      userId: user.id,
      plan: payload.plan,
      gateway: payload.gateway,
      currency: payload.currency,
      amount: payload.amount,
      prorationCredit: payload.prorationCredit ?? 0,
      status: "paid",
      mode: org.billingMode,
      externalRef: `${payload.gateway.toUpperCase()}-${payload.eventId.slice(0, 12)}`,
      createdAt: nowIso,
    };
    db.invoices.unshift(createdInvoice);

    db.notifications.unshift({
      id: `ntf_${crypto.randomBytes(5).toString("hex")}`,
      userId: user.id,
      orgId: org.id,
      title: `Subscription active: ${PLAN_CATALOG[payload.plan].name}`,
      body: `Paid ${payload.currency} ${payload.amount} via ${payload.gateway}${
        payload.prorationCredit ? ` (proration credit: ${payload.currency} ${payload.prorationCredit})` : ""
      }.`,
      category: "billing",
      createdAt: nowIso,
    });
  } else if (payload.eventType === "trial.started") {
    org.plan = payload.plan;
    org.subscriptionStatus = "trialing";
    org.trialEndsAt = daysFromNow(7);
    org.validUntil = daysFromNow(7);
    org.updatedAt = nowIso;
    if (user.role !== "admin") {
      user.role = PLAN_CATALOG[payload.plan].roleGranted;
    }
    db.notifications.unshift({
      id: `ntf_${crypto.randomBytes(5).toString("hex")}`,
      userId: user.id,
      orgId: org.id,
      title: `7-day trial started: ${PLAN_CATALOG[payload.plan].name}`,
      body: `Full feature access unlocked through ${daysFromNow(7).slice(0, 10)}.`,
      category: "billing",
      createdAt: nowIso,
    });
  } else if (payload.eventType === "invoice.payment_failed") {
    org.subscriptionStatus = "past_due";
    org.dunningGraceUntil = daysFromNow(7);
    org.updatedAt = nowIso;
    createdInvoice = {
      id: `inv_${crypto.randomBytes(5).toString("hex")}`,
      orgId: org.id,
      userId: user.id,
      plan: org.plan,
      gateway: payload.gateway,
      currency: payload.currency,
      amount: payload.amount,
      prorationCredit: 0,
      status: "failed",
      mode: org.billingMode,
      externalRef: `FAIL-${payload.eventId.slice(0, 12)}`,
      createdAt: nowIso,
    };
    db.invoices.unshift(createdInvoice);
    db.notifications.unshift({
      id: `ntf_${crypto.randomBytes(5).toString("hex")}`,
      userId: user.id,
      orgId: org.id,
      title: "Payment failed — 7-day dunning grace active",
      body: "Update your bKash/SSLCommerz or card method before access pauses automatically.",
      category: "billing",
      createdAt: nowIso,
    });
  } else if (payload.eventType === "charge.refunded") {
    org.plan = "free";
    org.subscriptionStatus = "refunded";
    org.validUntil = null;
    org.trialEndsAt = null;
    org.dunningGraceUntil = null;
    org.updatedAt = nowIso;
    if (user.role !== "admin") {
      user.role = "free";
    }
    const targetInv = payload.invoiceId
      ? db.invoices.find((i) => i.id === payload.invoiceId && i.orgId === org.id)
      : db.invoices.find((i) => i.orgId === org.id && i.status === "paid");
    if (targetInv) {
      targetInv.status = "refunded";
      createdInvoice = targetInv;
    }
    db.notifications.unshift({
      id: `ntf_${crypto.randomBytes(5).toString("hex")}`,
      userId: user.id,
      orgId: org.id,
      title: "Refund processed — reverted to Free tier",
      body: "Paid entitlements were revoked immediately upon verified refund confirmation.",
      category: "billing",
      createdAt: nowIso,
    });
  }

  db.webhookEvents.unshift({
    eventId: payload.eventId,
    gateway: payload.gateway,
    eventType: payload.eventType,
    signatureValid: true,
    payloadSummary: `${org.id} · ${payload.plan} · ${payload.currency} ${payload.amount}`,
    processedAt: nowIso,
  });
  if (db.webhookEvents.length > 200) {
    db.webhookEvents = db.webhookEvents.slice(0, 200);
  }

  await persistDb(db);

  await appendAuditLog({
    orgId: org.id,
    userId: user.id,
    action: `billing.${payload.eventType}`,
    resource: `webhook:${payload.eventId}`,
    outcome: "allow",
    details: { gateway: payload.gateway, amount: payload.amount, currency: payload.currency },
  });

  await sendTransactionalEmail({
    userId: user.id,
    orgId: org.id,
    recipient: user.email,
    subject: `[Shongket Billing] ${payload.eventType} — ${PLAN_CATALOG[payload.plan].name}`,
    template: "billing_event",
    bodyText: `Billing update for ${org.name}: event ${payload.eventType} processed (${payload.currency} ${payload.amount} via ${payload.gateway}). Mode: ${org.billingMode}.`,
  });

  return { deduplicated: false, status: payload.eventType, invoice: createdInvoice };
}
