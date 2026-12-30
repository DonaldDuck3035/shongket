import { GuideRail } from "@/components/cf/primitives";

export const metadata = { title: "Refund & Cancellation Policy" };

export default function RefundsPage() {
  return (
    <GuideRail className="py-14" showBottomBorder={false}>
      <article className="mx-auto max-w-3xl space-y-5 text-sm leading-relaxed text-[var(--fg-300)]">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">Refund & Cancellation Policy</h1>
        <p>Local BDT plans billed through SSLCommerz / bKash and international USD plans billed through Stripe carry a 7-day trial window prior to paid commitment.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">Entitlement Revocation Upon Refund</h2>
        <p>Verified refunds revert the organization immediately to the Free Starter tier and append an immutable entry in the security audit trail.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">Dunning Grace Period</h2>
        <p>When a recurring renewal fails, Shongket enters a 7-day `past_due` grace window before pausing paid API keys and multi-channel alerts.</p>
      </article>
    </GuideRail>
  );
}
