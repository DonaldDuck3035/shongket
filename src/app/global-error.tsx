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
      <body style={{ background: "#151414", color: "#f0e3de", fontFamily: "system-ui, sans-serif", padding: "6rem 1.5rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>Critical Platform Fault</h1>
        <p style={{ color: "#a3a3a3", marginBottom: "1.5rem" }}>
          Ref: {error.digest || "global_boundary"}
        </p>
        <button
          onClick={reset}
          style={{ background: "#ff5e1f", color: "#fffbf5", border: 0, borderRadius: "999px", padding: "0.75rem 1.5rem", fontWeight: 600, cursor: "pointer" }}
        >
          Reload Shongket
        </button>
      </body>
    </html>
  );
}
