"use client";

import dynamic from "next/dynamic";
import type { SectorSummary } from "@/lib/types";

const DseMarketTopology3D = dynamic(
  () => import("@/components/visuals/dse-topology-3d").then((m) => m.DseMarketTopology3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-[480px] w-full rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-6 flex items-center justify-center font-mono text-xs text-[var(--fg-300)]">
        Initializing 3D DSE sector liquidity topology…
      </div>
    ),
  }
);

export function DseTopologyLoader({
  sectors,
  heightClass,
}: {
  sectors: SectorSummary[];
  heightClass?: string;
}) {
  return <DseMarketTopology3D sectors={sectors} heightClass={heightClass} />;
}
