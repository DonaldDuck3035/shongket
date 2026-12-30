import { NextResponse } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import { listEmailOutboxRls, listNotificationsRls, loadDb, persistDb } from "@/lib/db";

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const [notifications, emailOutbox] = await Promise.all([
    listNotificationsRls(ctx.rls),
    listEmailOutboxRls(ctx.rls),
  ]);
  return NextResponse.json({ notifications, emailOutbox });
}

export async function PATCH() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const db = await loadDb();
  const now = new Date().toISOString();
  for (const n of db.notifications) {
    if (n.userId === ctx.user.id && n.orgId === ctx.org.id && !n.readAt) {
      n.readAt = now;
    }
  }
  await persistDb(db);
  return NextResponse.json({ ok: true });
}
