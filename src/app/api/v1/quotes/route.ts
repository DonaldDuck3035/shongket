import { NextResponse, type NextRequest } from "next/server";
import { metric } from "@vercel/functions";
import { getMarketSnapshot } from "@/lib/market/dse-feed";
import { applyRateLimitHeaders, createCorsHeaders } from "@/lib/security";
import { attachV1Headers, authorizePublicOrBearer } from "@/app/api/v1/_auth";

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204, headers: createCorsHeaders(request.headers.get("origin")) });
}

export async function GET(request: NextRequest) {
  const check = await authorizePublicOrBearer(request, "quotes:read");
  if (!check.authorized) return check.response;
  if (!check.rl.allowed) {
    return applyRateLimitHeaders(
      attachV1Headers(NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 }), request),
      check.rl
    );
  }

  const sectorFilter = new URL(request.url).searchParams.get("sector");
  const snapshot = await getMarketSnapshot();
  const data = snapshot.securities
    .filter((s) => !sectorFilter || s.sector.toLowerCase().includes(sectorFilter.toLowerCase()))
    .map((s) => ({
      ticker: s.ticker,
      name: s.name,
      sector: s.sector,
      category: s.category,
      ltp: s.ltp,
      changePct: s.changePct,
      volume: s.volume,
      turnoverCr: s.turnoverCr,
      peRatio: s.peRatio,
      pbRatio: s.pbRatio,
      dividendYieldPct: s.dividendYieldPct,
      beneishMScore: s.forensic.beneishMScore,
      auditOpinion: s.forensic.auditOpinion,
    }));

  metric("api_v1.quotes", 1, { outcome: "ok", tier: check.tier });
  const res = NextResponse.json({
    meta: {
      source: snapshot.macro.source,
      asOfBst: snapshot.macro.asOfBst,
      isDelayed: snapshot.macro.isDelayed,
      tier: check.tier,
      count: data.length,
    },
    macro: snapshot.macro,
    quotes: data,
  });
  return applyRateLimitHeaders(attachV1Headers(res, request), check.rl);
}
