import { NextResponse } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }
  return NextResponse.json({
    user: ctx.user,
    org: ctx.org,
    sessionId: ctx.sessionId,
  });
}
