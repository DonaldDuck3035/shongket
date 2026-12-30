import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { buildSessionCookieOptions, createSessionForUser, SESSION_COOKIE_NAME } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/comms";
import { appendAuditLog, hashPassword, loadDb, persistDb, toPublicUser } from "@/lib/db";
import {
  applyRateLimitHeaders,
  checkRateLimit,
  getClientIp,
  isBotHoneypotTriggered,
  sanitizeText,
  verifyCsrfOrigin,
} from "@/lib/security";

const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
  residency: z.enum(["resident", "nrb", "corporate", "sponsor"]).default("resident"),
  website_url: z.string().optional(),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit("auth_signup", ip, 10, 60_000);
  if (!rl.allowed) {
    return applyRateLimitHeaders(
      NextResponse.json({ error: "Too many signup attempts. Please wait." }, { status: 429 }),
      rl
    );
  }

  const body = await request.json().catch(() => null);
  if (isBotHoneypotTriggered(body)) {
    return NextResponse.json({ error: "Bot check rejected request." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = await loadDb();
  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return NextResponse.json(
      { error: "An account with that email already exists." },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const orgId = `org_${crypto.randomBytes(6).toString("hex")}`;
  const userId = `usr_${crypto.randomBytes(6).toString("hex")}`;
  const verifyToken = crypto.randomBytes(16).toString("hex");
  const cleanName = sanitizeText(parsed.data.name, 80);

  const newOrg = {
    id: orgId,
    name: `${cleanName} Portfolio`,
    slug: `org-${crypto.randomBytes(4).toString("hex")}`,
    country: parsed.data.residency === "nrb" ? "Global NRB" : "Bangladesh",
    plan: "free" as const,
    billingMode: "test" as const,
    subscriptionStatus: "active" as const,
    trialEndsAt: null,
    dunningGraceUntil: null,
    validUntil: null,
    createdAt: now,
    updatedAt: now,
  };

  const newUser = {
    id: userId,
    orgId,
    name: cleanName,
    email: normalizedEmail,
    passwordHash: hashPassword(parsed.data.password),
    role: "free" as const,
    residency: parsed.data.residency,
    currency: parsed.data.residency === "nrb" ? ("USD" as const) : ("BDT" as const),
    locale: "en" as const,
    emailVerified: false,
    emailVerificationToken: verifyToken,
    isDemo: false,
    unsubscribedEmails: false,
    createdAt: now,
    lastLoginAt: now,
  };

  db.organizations.push(newOrg);
  db.users.push(newUser);
  await persistDb(db);

  const { token } = await createSessionForUser(newUser, {
    userAgent: request.headers.get("user-agent") || "Unknown",
    ipAddress: ip,
  });

  await sendTransactionalEmail({
    userId,
    orgId,
    recipient: normalizedEmail,
    subject: "Verify your Shongket (সংকেত) account",
    template: "email_verification",
    bodyText: `Welcome ${cleanName}! Verify your email inside Settings using token: ${verifyToken}`,
  });

  await appendAuditLog({
    orgId,
    userId,
    action: "auth.signup",
    resource: `user:${userId}`,
    outcome: "allow",
    ipAddress: ip,
  });

  metric("auth.signup", 1, { outcome: "success" });

  const response = NextResponse.json({
    user: toPublicUser(newUser),
    org: newOrg,
    verificationHint: verifyToken,
  });
  response.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
  return applyRateLimitHeaders(response, rl);
}
