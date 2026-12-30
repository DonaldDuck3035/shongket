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
          background: "#0b0e14",
          color: "#d1d4dc",
          fontFamily: "system-ui, sans-serif",
          border: "2px solid #242938",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 10,
              background: "#2962ff",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            S
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, color: "#f3f6fb" }}>Shongket (সংকেত)</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.05, color: "#f3f6fb" }}>
            Institutional equity terminal for the Dhaka Stock Exchange.
          </div>
          <div style={{ fontSize: 26, color: "#787b86" }}>
            Forensic Fundamentals · Bonus-Adjusted Total Returns · Block Scanner · 2026–27 NBR Tax
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#5b9cf6" }}>
          <span>shongket-bay.vercel.app</span>
          <span style={{ color: "#089981" }}>DSE · Asia/Dhaka (UTC+6)</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
