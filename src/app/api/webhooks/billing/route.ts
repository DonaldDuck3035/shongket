import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { processVerifiedBillingWebhook } from "@/lib/billing";
import { getWebhookSecretString } from "@/lib/env";
import { verifyHmacSignatureHeader } from "@/lib/security";

const webhookSchema = z.object({
  eventId: z.string().min(4).max(120),
  eventType: z.enum([
    "checkout.completed",
    "trial.started",
    "subscription.upgraded",
    "invoice.payment_failed",
    "charge.refunded",
  ]),
  gateway: z.enum(["sslcommerz_bkash", "stripe"]),
  orgId: z.string().min(3),
  userId: z.string().min(3),
  plan: z.enum(["free", "pro_bdt", "nrb_usd", "institutional_b2b"]),
  amount: z.number().min(0),
  currency: z.enum(["BDT", "USD"]),
  prorationCredit: z.number().min(0).optional(),
  invoiceId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-shongket-signature");
  const verification = verifyHmacSignatureHeader(rawBody, signature, getWebhookSecretString());

  if (!verification.valid) {
    metric("billing.webhook", 1, { outcome: "signature_rejected" });
    return NextResponse.json(
      { error: "Webhook signature verification failed", reason: verification.reason },
      { status: 401 }
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = webhookSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid webhook payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const result = await processVerifiedBillingWebhook(parsed.data);
    metric("billing.webhook", 1, {
      outcome: result.deduplicated ? "deduplicated" : "processed",
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    metric("billing.webhook", 1, { outcome: "error" });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook processing failure" },
      { status: 400 }
    );
  }
}
