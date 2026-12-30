import { GuideRail } from "@/components/cf/primitives";
import { CompareClient } from "@/components/market/compare-client";
import { getMarketSnapshot } from "@/lib/market/dse-feed";

export const metadata = {
  title: "Peer & Bank CAMELS Comparison Matrix",
  description: "Compare up to four DSE securities side-by-side across valuation, cash conversion, ownership, and bank solvency ratios.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ tickers?: string }>;
}) {
  const { tickers } = await searchParams;
  const snapshot = await getMarketSnapshot();
  const initialTickers = tickers
    ? tickers
        .split(",")
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean)
    : ["BRACBANK", "CITYBANK", "EBL", "ISLAMIBANK"];

  return (
    <GuideRail className="py-12" showBottomBorder={false}>
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Peer & Sector Benchmarking Matrix
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-300)]">
          Default preset compares Bangladesh’s leading commercial banks on NPL%, CAR%, foreign ownership, and audit integrity. Swap in any four DSE tickers.
        </p>
      </div>
      <CompareClient securities={snapshot.securities} initialTickers={initialTickers} />
    </GuideRail>
  );
}
