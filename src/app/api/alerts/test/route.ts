import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedContext } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/comms";
import { loadDb, persistDb } from "@/lib/db";
import { verifyCsrfOrigin } from "@/lib/security";

const testSchema = z.object({
  alertId: z.string().min(3),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = testSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid alertId" }, { status: 400 });

  const db = await loadDb();
  const rule = db.alertRules.find(
    (r) => r.id === parsed.data.alertId && r.userId === ctx.user.id && r.orgId === ctx.org.id
  );
  if (!rule) return NextResponse.json({ error: "Alert rule not found" }, { status: 404 });

  const now = new Date().toISOString();
  rule.lastTriggeredAt = now;
  const title = `Test Alert Triggered: ${rule.ticker} (${rule.condition})`;
  const message = `Rule fired across [${rule.channels.join(", ")}]${
    rule.thresholdValue ? ` at threshold ${rule.thresholdValue}` : ""
  }.`;

  db.notifications.unshift({
    id: `ntf_${crypto.randomBytes(6).toString("hex")}`,
    userId: ctx.user.id,
    orgId: ctx.org.id,
    title,
    body: message,
    category: "alert",
    ticker: rule.ticker,
    readAt: null,
    createdAt: now,
  });
  await persistDb(db);

  if (rule.channels.includes("email") && !ctx.user.unsubscribedEmails) {
    await sendTransactionalEmail({
      userId: ctx.user.id,
      orgId: ctx.org.id,
      recipient: ctx.user.email,
      subject: `[Shongket Alert] ${title}`,
      template: "psi_alert",
      bodyText: message,
    });
  }

  return NextResponse.json({ ok: true, dispatchedChannels: rule.channels, title });
}
