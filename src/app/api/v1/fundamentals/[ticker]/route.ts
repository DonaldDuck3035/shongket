import { NextResponse, type NextRequest } from "next/server";
import { getSecurityByTicker } from "@/lib/market/dse-feed";
import { applyRateLimitHeaders, createCorsHeaders } from "@/lib/security";
import { attachV1Headers, authorizePublicOrBearer } from "@/app/api/v1/_auth";

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204, headers: createCorsHeaders(request.headers.get("origin")) });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ ticker: string }> }
) {
  const check = await authorizePublicOrBearer(request, "fundamentals:read");
  if (!check.authorized) return check.response;
  if (!check.rl.allowed) {
    return applyRateLimitHeaders(
      attachV1Headers(NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 }), request),
      check.rl
    );
  }

  const { ticker } = await context.params;
  const security = await getSecurityByTicker(ticker);
  if (!security) {
    return applyRateLimitHeaders(
      attachV1Headers(
        NextResponse.json({ error: `Ticker '${ticker}' not found` }, { status: 404 }),
        request
      ),
      check.rl
    );
  }

  const res = NextResponse.json({
    ticker: security.ticker,
    name: security.name,
    sector: security.sector,
    category: security.category,
    valuation: {
      ltp: security.ltp,
      peRatio: security.peRatio,
      pbRatio: security.pbRatio,
      dividendYieldPct: security.dividendYieldPct,
      marketCapCr: security.marketCapCr,
      freeFloatMarketCapCr: security.freeFloatMarketCapCr,
    },
    forensic: security.forensic,
    bankMetrics: security.bankMetrics ?? null,
    financials: security.financials,
    corporateActions: security.corporateActions,
  });
  return applyRateLimitHeaders(attachV1Headers(res, request), check.rl);
}
