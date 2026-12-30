import { GuideRail } from "@/components/cf/primitives";

export const metadata = { title: "BSEC Regulatory & Data Vendor Disclosures" };

export default function RegulatoryDisclosuresPage() {
  return (
    <GuideRail className="py-14" showBottomBorder={false}>
      <article className="mx-auto max-w-3xl space-y-5 text-sm leading-relaxed text-[var(--fg-300)]">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">BSEC Non-Advisory & Data Attribution</h1>
        <p>Shongket (সংকেত) is a financial information and analytical software platform. Nothing published on this site constitutes investment, legal, or tax advice under Bangladesh Securities and Exchange Commission (BSEC) rules.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">Market Data Delays & Licensing</h2>
        <p>Unless explicitly marked as Live DSE via a licensed vendor feed, displayed quotes represent delayed snapshots (≥15 minutes) or structured historical research datasets. Real-time Top-10 market depth requires direct registration with DSE-Mobile or an authorized TREC holder OMS.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">Bangladesh Tax Calculations</h2>
        <p>NBR Tax Center figures model publicly notified Income Tax Act 2023 rules (FY 2026–27 assessment year). Verify final returns with a qualified Bangladesh chartered accountant.</p>
      </article>
    </GuideRail>
  );
}
