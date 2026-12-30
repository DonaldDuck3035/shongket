import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { buildSessionCookieOptions, createSessionForUser, SESSION_COOKIE_NAME } from "@/lib/auth";
import { appendAuditLog, loadDb, toPublicUser, verifyPassword } from "@/lib/db";
import {
  applyRateLimitHeaders,
  checkRateLimit,
  getClientIp,
  isBotHoneypotTriggered,
  verifyCsrfOrigin,
} from "@/lib/security";

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(1).max(128),
  website_url: z.string().optional(),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const ip = getClientIp(request);
  const rl = checkRateLimit("auth_login", ip, 15, 60_000);
  if (!rl.allowed) {
    return applyRateLimitHeaders(
      NextResponse.json({ error: "Too many login attempts. Please wait." }, { status: 429 }),
      rl
    );
  }

  const body = await request.json().catch(() => null);
  if (isBotHoneypotTriggered(body)) {
    return NextResponse.json({ error: "Rejected" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
  }

  const db = await loadDb();
  const email = parsed.data.email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === email);

  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    metric("auth.login", 1, { outcome: "invalid_credentials" });
    await appendAuditLog({
      action: "auth.login",
      resource: `email:${email}`,
      outcome: "deny",
      ipAddress: ip,
      details: { reason: "bad_credentials" },
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const org = db.organizations.find((o) => o.id === user.orgId);
  if (!org) {
    return NextResponse.json({ error: "Account organization not found." }, { status: 500 });
  }

  const { token } = await createSessionForUser(user, {
    userAgent: request.headers.get("user-agent") || "Unknown",
    ipAddress: ip,
  });

  await appendAuditLog({
    orgId: org.id,
    userId: user.id,
    action: "auth.login",
    resource: `user:${user.id}`,
    outcome: "allow",
    ipAddress: ip,
  });

  metric("auth.login", 1, { outcome: "success" });

  const response = NextResponse.json({ user: toPublicUser(user), org });
  response.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
  return applyRateLimitHeaders(response, rl);
}
