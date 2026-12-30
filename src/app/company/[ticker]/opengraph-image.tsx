import { ImageResponse } from "next/og";
import { getSecurityByTicker } from "@/lib/market/dse-feed";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CompanyOpenGraphImage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const security = await getSecurityByTicker(ticker);
  const symbol = security?.ticker ?? ticker.toUpperCase();
  const ltp = security ? `৳${security.ltp.toFixed(2)}` : "DSE";
  const name = security?.name ?? "Dhaka Stock Exchange Equity Dossier";
  const mScore = security ? security.forensic.beneishMScore.toFixed(2) : "—";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#151414",
          color: "#f0e3de",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#ff5e1f" }}>
          <span>SHONGKET (সংকেত)</span>
          <span>DSE:{symbol}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 78, fontWeight: 700, color: "#fffbf5" }}>{symbol}</div>
          <div style={{ fontSize: 32, color: "#a3a3a3" }}>{name}</div>
        </div>
        <div style={{ display: "flex", gap: 48, fontSize: 28, color: "#f0e3de" }}>
          <span>LTP: {ltp}</span>
          <span>Beneish M-Score: {mScore}</span>
          <span>{security?.forensic.auditOpinion ?? "RESEARCH"}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
