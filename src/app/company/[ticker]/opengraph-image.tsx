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
  const isUp = (security?.changePct ?? 0) >= 0;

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
          background: "#0b0e14",
          color: "#d1d4dc",
          fontFamily: "system-ui, sans-serif",
          border: "2px solid #242938",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#5b9cf6" }}>
          <span>SHONGKET TERMINAL</span>
          <span>DSE:{symbol}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 78, fontWeight: 700, color: "#f3f6fb" }}>{symbol}</div>
          <div style={{ fontSize: 32, color: "#787b86" }}>{name}</div>
        </div>
        <div style={{ display: "flex", gap: 48, fontSize: 28, color: "#f3f6fb" }}>
          <span style={{ color: isUp ? "#089981" : "#f23645" }}>LTP: {ltp}</span>
          <span>M-Score: {mScore}</span>
          <span>{security?.forensic.auditOpinion ?? "RESEARCH"}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
