import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { sendTransactionalEmail } from "@/lib/comms";
import { appendAuditLog, hashPassword, loadDb, persistDb } from "@/lib/db";
import { checkRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/security";

const requestResetSchema = z.object({
  mode: z.literal("request"),
  email: z.string().email(),
});

const completeResetSchema = z.object({
  mode: z.literal("complete"),
  email: z.string().email(),
  token: z.string().min(8),
  newPassword: z.string().min(8).max(128),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ip = getClientIp(request);
  const rl = checkRateLimit("auth_reset", ip, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many reset requests" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const db = await loadDb();

  if (body?.mode === "complete") {
    const parsed = completeResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reset payload" }, { status: 400 });
    }
    const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
    if (
      !user ||
      !user.passwordResetToken ||
      user.passwordResetToken !== parsed.data.token ||
      !user.passwordResetExpiresAt ||
      new Date(user.passwordResetExpiresAt).getTime() < Date.now()
    ) {
      return NextResponse.json({ error: "Reset token invalid or expired" }, { status: 400 });
    }
    user.passwordHash = hashPassword(parsed.data.newPassword);
    user.passwordResetToken = null;
    user.passwordResetExpiresAt = null;
    // Revoke all previous sessions on password reset
    for (const s of db.sessions) {
      if (s.userId === user.id && !s.revokedAt) s.revokedAt = new Date().toISOString();
    }
    await persistDb(db);
    await appendAuditLog({
      orgId: user.orgId,
      userId: user.id,
      action: "auth.password_reset_completed",
      resource: `user:${user.id}`,
      outcome: "allow",
      ipAddress: ip,
    });
    return NextResponse.json({ ok: true, message: "Password updated and old sessions revoked." });
  }

  const parsed = requestResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (user) {
    const token = crypto.randomBytes(12).toString("hex");
    user.passwordResetToken = token;
    user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60_000).toISOString();
    await persistDb(db);
    await sendTransactionalEmail({
      userId: user.id,
      orgId: user.orgId,
      recipient: user.email,
      subject: "Shongket Password Reset Request",
      template: "password_reset",
      bodyText: `Use reset token ${token} within 30 minutes to set a new password.`,
    });
  }
  // Always return uniform response to avoid email enumeration
  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, a reset token has been dispatched.",
  });
}
