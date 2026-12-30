import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { loadDb, persistDb } from "@/lib/db";
import { checkRateLimit, createCorsHeaders, getClientIp } from "@/lib/security";

export async function authorizePublicOrBearer(request: NextRequest, scope: string) {
  const auth = request.headers.get("authorization");
  const ip = getClientIp(request);
  if (auth && auth.toLowerCase().startsWith("bearer ")) {
    const rawKey = auth.slice(7).trim();
    const hash = crypto.createHash("sha256").update(rawKey).digest("hex");
    const db = await loadDb();
    const match = db.apiKeys.find((k) => k.keyHash === hash && !k.revokedAt);
    if (!match) {
      return {
        authorized: false as const,
        response: NextResponse.json(
          { error: "Invalid or revoked API key" },
          { status: 401, headers: createCorsHeaders(request.headers.get("origin")) }
        ),
      };
    }
    if (!match.scopes.includes(scope)) {
      return {
        authorized: false as const,
        response: NextResponse.json(
          { error: `API key missing required scope: ${scope}` },
          { status: 403, headers: createCorsHeaders(request.headers.get("origin")) }
        ),
      };
    }
    match.lastUsedAt = new Date().toISOString();
    await persistDb(db);
    const rl = checkRateLimit("api_v1_key", match.id, 120, 60_000);
    return { authorized: true as const, tier: "api_key", rl };
  }

  // Public sandbox quota so /developers sandbox works interactively
  const rl = checkRateLimit("api_v1_public", ip, 30, 60_000);
  return { authorized: true as const, tier: "public_sandbox", rl };
}

export function attachV1Headers(response: NextResponse, request: NextRequest) {
  const cors = createCorsHeaders(request.headers.get("origin"));
  for (const [k, v] of Object.entries(cors)) {
    response.headers.set(k, v);
  }
  return response;
}
