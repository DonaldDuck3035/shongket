import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedContext, revokeSessionById } from "@/lib/auth";
import { listSessionsRls, loadDb, persistDb } from "@/lib/db";
import { verifyCsrfOrigin } from "@/lib/security";

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const sessions = await listSessionsRls(ctx.rls);
  return NextResponse.json({
    currentSessionId: ctx.sessionId,
    sessions,
  });
}

export async function DELETE(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const targetId = searchParams.get("id");
  const revokeOthers = searchParams.get("others") === "true";

  if (revokeOthers) {
    const db = await loadDb();
    let count = 0;
    for (const s of db.sessions) {
      if (s.userId === ctx.user.id && s.id !== ctx.sessionId && !s.revokedAt) {
        s.revokedAt = new Date().toISOString();
        count += 1;
      }
    }
    await persistDb(db);
    return NextResponse.json({ ok: true, revokedCount: count });
  }

  if (!targetId) {
    return NextResponse.json({ error: "Specify ?id=<sessionId> or ?others=true" }, { status: 400 });
  }

  const ok = await revokeSessionById(targetId, ctx.user.id);
  if (!ok) {
    return NextResponse.json({ error: "Session not found or denied" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
