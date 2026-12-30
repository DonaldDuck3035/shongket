"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" data-theme="dark">
      <body style={{ background: "#0b0e14", color: "#d1d4dc", fontFamily: "system-ui, sans-serif", padding: "6rem 1.5rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.75rem", color: "#f3f6fb" }}>Critical Platform Fault</h1>
        <p style={{ color: "#787b86", marginBottom: "1.5rem" }}>
          Ref: {error.digest || "global_boundary"}
        </p>
        <button
          onClick={reset}
          style={{ background: "#2962ff", color: "#ffffff", border: 0, borderRadius: "6px", padding: "0.65rem 1.4rem", fontWeight: 600, cursor: "pointer" }}
        >
          Reload Shongket
        </button>
      </body>
    </html>
  );
}
