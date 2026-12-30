import { NextResponse } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import { listAuditLogsRls, loadDb } from "@/lib/db";

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const logs = await listAuditLogsRls(ctx.rls);
  const db = await loadDb();
  return NextResponse.json({
    role: ctx.user.role,
    logs,
    webhookEventsCount: ctx.user.role === "admin" ? db.webhookEvents.length : null,
    totalUsersCount: ctx.user.role === "admin" ? db.users.length : null,
  });
}
