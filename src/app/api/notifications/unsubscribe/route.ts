import { NextResponse, type NextRequest } from "next/server";
import { loadDb, persistDb } from "@/lib/db";

// RFC 8058 One-Click List-Unsubscribe-Post handler
export async function POST(request: NextRequest) {
  const userId = new URL(request.url).searchParams.get("u");
  if (!userId) return NextResponse.json({ error: "Missing user reference" }, { status: 400 });
  const db = await loadDb();
  const user = db.users.find((u) => u.id === userId);
  if (user) {
    user.unsubscribedEmails = true;
    await persistDb(db);
  }
  return NextResponse.json({ ok: true, unsubscribed: true });
}
