import { NextResponse } from "next/server";
import { getDbHealthInfo } from "@/lib/db";
import { getDseSessionStatus } from "@/lib/market/dse-clock";
import { getMarketSnapshot } from "@/lib/market/dse-feed";

export async function GET() {
  const snapshot = await getMarketSnapshot();
  const clock = getDseSessionStatus();
  const db = getDbHealthInfo();

  return NextResponse.json({
    status: "ok",
    service: "shongket-terminal",
    timestamp: new Date().toISOString(),
    database: db,
    market: {
      source: snapshot.macro.source,
      asOfBst: snapshot.macro.asOfBst,
      isDelayed: snapshot.macro.isDelayed,
      delayMinutes: snapshot.macro.delayMinutes,
      securitiesLoaded: snapshot.securities.length,
      session: clock,
    },
  });
}
