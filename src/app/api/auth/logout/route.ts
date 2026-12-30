import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  getAuthenticatedContext,
  revokeSessionById,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST() {
  const ctx = await getAuthenticatedContext();
  if (ctx) {
    await revokeSessionById(ctx.sessionId, ctx.user.id);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", buildSessionCookieOptions(0));
  return response;
}
