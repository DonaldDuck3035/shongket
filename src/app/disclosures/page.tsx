import { GuideRail } from "@/components/cf/primitives";
import { DisclosuresClient } from "@/components/market/disclosures-client";
import { getMarketSnapshot } from "@/lib/market/dse-feed";

export const revalidate = 60;

export const metadata = {
  title: "Structured PSI Disclosures (EDGAR for DSE)",
  description:
    "Categorized Dhaka Stock Exchange Price Sensitive Information (PSI), audit notices, sponsor declarations, and dividend filings in English and Bangla.",
};

export default async function DisclosuresPage() {
  const snapshot = await getMarketSnapshot();
  return (
    <GuideRail className="py-12" showBottomBorder={false}>
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Structured PSI & Regulatory Disclosures
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-300)]">
          Unlike DSE’s single mixed feed, Shongket classifies every disclosure by event type, severity, and bilingual English / বাংলা summary.
        </p>
      </div>
      <DisclosuresClient disclosures={snapshot.disclosures} />
    </GuideRail>
  );
}
