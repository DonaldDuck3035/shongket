import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  buildSessionCookieOptions,
  getAuthenticatedContext,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { appendAuditLog, loadDb, persistDb, toPublicUser } from "@/lib/db";
import { EMAIL_DNS_RECORDS } from "@/lib/comms";
import { sanitizeText, verifyCsrfOrigin } from "@/lib/security";

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  residency: z.enum(["resident", "nrb", "corporate", "sponsor"]).optional(),
  currency: z.enum(["BDT", "USD"]).optional(),
  locale: z.enum(["en", "bn"]).optional(),
  unsubscribedEmails: z.boolean().optional(),
});

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const db = await loadDb();
  const rawUser = db.users.find((u) => u.id === ctx.user.id);
  return NextResponse.json({
    user: ctx.user,
    org: ctx.org,
    emailDnsRecords: EMAIL_DNS_RECORDS,
    verificationTokenAvailable: Boolean(rawUser?.emailVerificationToken),
    demoVerifyToken: rawUser?.isDemo ? rawUser.emailVerificationToken : null,
  });
}

export async function PATCH(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile fields" }, { status: 400 });
  }

  const db = await loadDb();
  const user = db.users.find((u) => u.id === ctx.user.id);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (parsed.data.name) user.name = sanitizeText(parsed.data.name, 80);
  if (parsed.data.residency) user.residency = parsed.data.residency;
  if (parsed.data.currency) user.currency = parsed.data.currency;
  if (parsed.data.locale) user.locale = parsed.data.locale;
  if (typeof parsed.data.unsubscribedEmails === "boolean") {
    user.unsubscribedEmails = parsed.data.unsubscribedEmails;
  }

  await persistDb(db);
  await appendAuditLog({
    orgId: ctx.org.id,
    userId: ctx.user.id,
    action: "account.updated",
    resource: `user:${ctx.user.id}`,
    outcome: "allow",
  });

  return NextResponse.json({ user: toPublicUser(user) });
}

export async function DELETE(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (ctx.user.isDemo) {
    return NextResponse.json(
      { error: "Demo accounts cannot be permanently deleted. Sign up for a fresh account to test deletion." },
      { status: 400 }
    );
  }

  const db = await loadDb();
  db.users = db.users.filter((u) => u.id !== ctx.user.id);
  db.sessions = db.sessions.filter((s) => s.userId !== ctx.user.id);
  db.portfolioLots = db.portfolioLots.filter((l) => l.userId !== ctx.user.id);
  db.alertRules = db.alertRules.filter((r) => r.userId !== ctx.user.id);
  db.notifications = db.notifications.filter((n) => n.userId !== ctx.user.id);
  await persistDb(db);

  await appendAuditLog({
    orgId: ctx.org.id,
    userId: ctx.user.id,
    action: "account.deleted",
    resource: `user:${ctx.user.id}`,
    outcome: "allow",
  });

  const res = NextResponse.json({ ok: true, deleted: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", buildSessionCookieOptions(0));
  return res;
}
