import { GuideRail } from "@/components/cf/primitives";
import { ScreenerClient } from "@/components/market/screener-client";
import { getMarketSnapshot } from "@/lib/market/dse-feed";

export const revalidate = 60;

export const metadata = {
  title: "Multi-Factor DSE Stock Screener",
  description:
    "Screen Dhaka Stock Exchange stocks by valuation, dividend yield, ROE, cash conversion, Beneish M-Score, and audit opinion.",
};

export default async function ScreenerPage() {
  const snapshot = await getMarketSnapshot();
  return (
    <GuideRail className="py-12" showBottomBorder={false}>
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Multi-Factor DSE Screener
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-300)]">
          Filter listed equities by valuation multiples, cash-flow conversion, Beneish manipulation risk, category status (A/B/Z), and external audit opinions.
        </p>
      </div>
      <ScreenerClient securities={snapshot.securities} />
    </GuideRail>
  );
}
