import { ImageResponse } from "next/og";

export const alt = "Shongket (সংকেত) — Institutional Capital Markets Intelligence for DSE";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          border: "2px solid rgba(240,227,222,0.18)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 8,
              background: "#ff5e1f",
              color: "#fffbf5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            S
          </div>
          <div style={{ fontSize: 30, fontWeight: 600 }}>Shongket (সংকেত)</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 64, fontWeight: 600, lineHeight: 1.02, color: "#fffbf5" }}>
            Institutional intelligence for the Dhaka Stock Exchange.
          </div>
          <div style={{ fontSize: 26, color: "#a3a3a3" }}>
            Forensic Fundamentals · Bonus-Adjusted Total Returns · Block Scanner · 2026–27 NBR Tax
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#ff5e1f" }}>
          <span>shongket.vercel.app</span>
          <span>DSE · Asia/Dhaka (UTC+6)</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
