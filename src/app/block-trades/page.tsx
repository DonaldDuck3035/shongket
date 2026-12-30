import Link from "next/link";
import { GuideRail, StatusBadge } from "@/components/cf/primitives";
import { getMarketSnapshot } from "@/lib/market/dse-feed";
import { formatPct } from "@/lib/utils";

export const revalidate = 60;

export const metadata = {
  title: "DSE Block Market Scanner (Tk 5 Lakh+)",
  description:
    "Track privately negotiated Dhaka Stock Exchange block trades valued at Tk 5 lakh or more and spot institutional premiums or discount exits.",
};

export default async function BlockTradesPage() {
  const snapshot = await getMarketSnapshot();
  const blocks = snapshot.blockTrades;
  const totalValueLakh = blocks.reduce((acc, b) => acc + b.valueLakh, 0);
  const accumulationCount = blocks.filter((b) => b.flag === "INSTITUTIONAL_ACCUMULATION").length;
  const discountCount = blocks.filter((b) => b.flag === "DISCOUNT_EXIT").length;

  return (
    <GuideRail className="py-12" showBottomBorder={false}>
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Block Market Anomaly Scanner
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-300)]">
          Under DSE rules, privately negotiated transactions of Tk 5 lakh or more clear off the public order book. Shongket benchmarks every block VWAP against public LTP to surface accumulation vs. distressed exits.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3 font-mono tabular-nums">
        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[11px] text-[var(--fg-300)]">Total Block Turnover</div>
          <div className="mt-1 text-2xl font-semibold text-[var(--fg-200)]">
            ৳{(totalValueLakh / 100).toFixed(2)} Cr
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[11px] text-[var(--fg-300)]">Premium Accumulation Flags</div>
          <div className="mt-1 text-2xl font-semibold text-[var(--delta-up)]">{accumulationCount}</div>
        </div>
        <div className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5">
          <div className="text-[11px] text-[var(--fg-300)]">Discount Exit Flags</div>
          <div className="mt-1 text-2xl font-semibold text-[var(--delta-down)]">{discountCount}</div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm border border-[var(--border-100)] bg-[var(--bg-100)]">
        <table className="w-full min-w-[760px] text-left font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-100)] bg-[var(--bg-content)] text-[10px] uppercase text-[var(--fg-300)]">
              <th className="sticky-col bg-[var(--bg-content)] py-3 px-4">Ticker</th>
              <th className="py-3 px-3">Time</th>
              <th className="py-3 px-3 text-right">Shares</th>
              <th className="py-3 px-3 text-right">Range</th>
              <th className="py-3 px-3 text-right">Block VWAP</th>
              <th className="py-3 px-3 text-right">Public LTP</th>
              <th className="py-3 px-3 text-right">Spread</th>
              <th className="py-3 px-3 text-right">Value (Lakh)</th>
              <th className="py-3 px-4 text-right">Signal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-100)]">
            {blocks.map((b) => (
              <tr key={b.id} className="hover:bg-[var(--bg-300)]">
                <td className="sticky-col py-3 px-4 font-semibold text-[var(--fg-200)]">
                  <Link href={`/company/${b.ticker}`} className="hover:text-[var(--accent-100)]">
                    {b.ticker}
                  </Link>
                </td>
                <td className="py-3 px-3 text-[var(--fg-300)]">{b.timeBst}</td>
                <td className="py-3 px-3 text-right">{b.quantity.toLocaleString()}</td>
                <td className="py-3 px-3 text-right text-[var(--fg-300)]">
                  {b.minPrice.toFixed(1)}–{b.maxPrice.toFixed(1)}
                </td>
                <td className="py-3 px-3 text-right text-[var(--fg-200)]">৳{b.vwapPrice.toFixed(2)}</td>
                <td className="py-3 px-3 text-right">৳{b.publicLtp.toFixed(2)}</td>
                <td className={`py-3 px-3 text-right font-semibold ${b.premiumDiscountPct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"}`}>
                  {formatPct(b.premiumDiscountPct)}
                </td>
                <td className="py-3 px-3 text-right">৳{b.valueLakh.toFixed(2)}</td>
                <td className="py-3 px-4 text-right">
                  <StatusBadge
                    tone={
                      b.flag === "INSTITUTIONAL_ACCUMULATION"
                        ? "up"
                        : b.flag === "DISCOUNT_EXIT"
                        ? "down"
                        : "neutral"
                    }
                  >
                    {b.flag === "INSTITUTIONAL_ACCUMULATION"
                      ? "Accumulation"
                      : b.flag === "DISCOUNT_EXIT"
                      ? "Discount Exit"
                      : "Standard"}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GuideRail>
  );
}
