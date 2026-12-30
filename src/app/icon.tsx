import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ff5e1f",
          borderRadius: 12,
        }}
      >
        <div
          style={{
            color: "#fffbf5",
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: -1,
          }}
        >
          S
        </div>
      </div>
    ),
    { ...size }
  );
}
