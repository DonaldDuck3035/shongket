import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedContext } from "@/lib/auth";
import { appendAuditLog, loadDb, persistDb } from "@/lib/db";

const verifySchema = z.object({
  token: z.string().min(4).max(128),
});

export async function POST(request: NextRequest) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Verification token is required" }, { status: 400 });
  }

  const db = await loadDb();
  const user = db.users.find((u) => u.id === ctx.user.id);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (user.emailVerified) {
    return NextResponse.json({ ok: true, alreadyVerified: true });
  }
  if (!user.emailVerificationToken || user.emailVerificationToken !== parsed.data.token.trim()) {
    return NextResponse.json({ error: "Invalid verification token" }, { status: 400 });
  }

  user.emailVerified = true;
  user.emailVerificationToken = null;
  await persistDb(db);

  await appendAuditLog({
    orgId: user.orgId,
    userId: user.id,
    action: "auth.email_verified",
    resource: `user:${user.id}`,
    outcome: "allow",
  });

  return NextResponse.json({ ok: true, emailVerified: true });
}
