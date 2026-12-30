import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { buildSessionCookieOptions, createSessionForUser, SESSION_COOKIE_NAME } from "@/lib/auth";
import { appendAuditLog, loadDb, toPublicUser } from "@/lib/db";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

const demoSchema = z.object({
  persona: z.enum(["pro_bdt", "nrb_usd", "institutional_b2b", "free", "admin"]),
});

const EMAIL_BY_PERSONA: Record<string, string> = {
  pro_bdt: "pro@shongket.bd",
  nrb_usd: "nrb@shongket.bd",
  institutional_b2b: "desk@motijheelalpha.bd",
  free: "free@shongket.bd",
  admin: "admin@shongket.bd",
};

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const parsed = demoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid demo persona" }, { status: 400 });
  }

  const db = await loadDb();
  const targetEmail = EMAIL_BY_PERSONA[parsed.data.persona];
  const user = db.users.find((u) => u.email === targetEmail && u.isDemo);
  if (!user) {
    return NextResponse.json({ error: "Demo account not found" }, { status: 404 });
  }
  const org = db.organizations.find((o) => o.id === user.orgId);
  if (!org) {
    return NextResponse.json({ error: "Organization missing" }, { status: 500 });
  }

  const ip = getClientIp(request);
  const { token } = await createSessionForUser(user, {
    userAgent: request.headers.get("user-agent") || "Demo Switcher",
    ipAddress: ip,
  });

  await appendAuditLog({
    orgId: org.id,
    userId: user.id,
    action: "auth.demo_login",
    resource: `persona:${parsed.data.persona}`,
    outcome: "allow",
    ipAddress: ip,
  });

  const response = NextResponse.json({ user: toPublicUser(user), org });
  response.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
  return response;
}
