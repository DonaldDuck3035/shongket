import { NextResponse, type NextRequest } from "next/server";
import { getMarketSnapshot } from "@/lib/market/dse-feed";
import { applyRateLimitHeaders, createCorsHeaders } from "@/lib/security";
import { attachV1Headers, authorizePublicOrBearer } from "@/app/api/v1/_auth";

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204, headers: createCorsHeaders(request.headers.get("origin")) });
}

export async function GET(request: NextRequest) {
  const check = await authorizePublicOrBearer(request, "blocks:read");
  if (!check.authorized) return check.response;
  if (!check.rl.allowed) {
    return applyRateLimitHeaders(
      attachV1Headers(NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 }), request),
      check.rl
    );
  }
  const snapshot = await getMarketSnapshot();
  const res = NextResponse.json({
    count: snapshot.blockTrades.length,
    thresholdNote: "DSE block market transactions valued at Tk 5 lakh or above",
    blockTrades: snapshot.blockTrades,
  });
  return applyRateLimitHeaders(attachV1Headers(res, request), check.rl);
}
