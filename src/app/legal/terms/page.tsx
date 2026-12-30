import { GuideRail } from "@/components/cf/primitives";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <GuideRail className="py-14" showBottomBorder={false}>
      <article className="mx-auto max-w-3xl space-y-5 text-sm leading-relaxed text-[var(--fg-300)]">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">Terms of Service</h1>
        <p>Effective Date: December 30, 2026. By accessing Shongket (সংকেত), you agree to use all market data, forensic indicators, and tax calculations for lawful personal or authorized institutional research only.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">1. No Redistribution Without License</h2>
        <p>Automated scraping of Shongket endpoints outside issued API keys and documented rate limits is prohibited. Institutional desks must maintain an active Institutional B2B plan for commercial redistribution.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">2. Account & API Key Security</h2>
        <p>Users are responsible for safeguarding credentials and issued `shk_live_` bearer tokens. Shongket enforces server-revocable sessions and hashes all API keys using SHA-256.</p>
      </article>
    </GuideRail>
  );
}
