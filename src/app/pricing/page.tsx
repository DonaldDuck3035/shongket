import { CheckCircle2 } from "lucide-react";
import { ButtonLink, GuideRail, StatusBadge } from "@/components/cf/primitives";
import { PLAN_CATALOG } from "@/lib/billing";

export const metadata = {
  title: "Dual-Currency Pricing (BDT & USD)",
  description:
    "Plans tailored for local Dhaka retail via bKash/SSLCommerz, Non-Resident Bangladeshis via Stripe USD, and institutional TREC brokerage desks.",
};

export default function PricingPage() {
  return (
    <GuideRail className="py-12" showBottomBorder={false}>
      <div className="mb-10 max-w-2xl">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">
          Pricing built for Bangladesh & global NRBs
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-300)]">
          Why pure Western SaaS pricing fails in Dhaka: we pair an accessible bKash/Nagad local tier with higher-ARPU NRB and B2B Institutional API tiers. Every plan includes a Test/Sandbox lifecycle inside the terminal.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Object.values(PLAN_CATALOG).map((plan) => {
          const featured = plan.id === "pro_bdt";
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-lg border bg-[var(--bg-content)] p-6 ${
                featured ? "border-[var(--accent-100)]" : "border-[var(--border-100)]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[var(--fg-200)]">{plan.name}</h2>
                  {plan.badge ? <StatusBadge tone={featured ? "accent" : "neutral"}>{plan.badge}</StatusBadge> : null}
                </div>
                <div className="mt-4 font-mono tabular-nums">
                  <span className="text-3xl font-semibold text-[var(--fg-200)]">
                    {plan.currency === "BDT"
                      ? plan.priceBdtMonthly === 0
                        ? "৳0"
                        : `৳${plan.priceBdtMonthly}`
                      : `$${plan.priceUsdMonthly}`}
                  </span>
                  <span className="text-xs text-[var(--fg-300)]"> / month</span>
                </div>
                <p className="mt-2 text-xs text-[var(--fg-300)]">{plan.description}</p>
                <ul className="mt-5 space-y-2.5 text-xs text-[var(--fg-100)]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--delta-up)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <ButtonLink
                href={plan.id === "free" ? "/auth?mode=signup" : "/terminal/billing"}
                variant={featured ? "primary" : "secondary"}
                className="mt-7 w-full"
              >
                {plan.id === "free" ? "Create Free Account" : "Open Billing Sandbox"}
              </ButtonLink>
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-6">
        <h2 className="text-lg font-semibold text-[var(--fg-200)]">Billing Edge Cases Handled End-to-End</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs text-[var(--fg-300)]">
          <div>
            <div className="font-semibold text-[var(--fg-100)] mb-1">HMAC Webhook Verification</div>
            Every webhook requires `X-Shongket-Signature` verified via `crypto.timingSafeEqual` within a 5-minute replay window.
          </div>
          <div>
            <div className="font-semibold text-[var(--fg-100)] mb-1">Idempotency Deduplication</div>
            Duplicate deliveries hit the `webhook_events` ledger and return `200 deduplicated` with zero double-charges.
          </div>
          <div>
            <div className="font-semibold text-[var(--fg-100)] mb-1">Proration & 7-Day Trials</div>
            Mid-cycle upgrades compute remaining-cycle credit; trials automatically unlock RBAC entitlements for 7 days.
          </div>
          <div>
            <div className="font-semibold text-[var(--fg-100)] mb-1">Dunning & Refunds</div>
            Payment failures trigger a 7-day `past_due` grace window; confirmed refunds immediately revoke paid tiers.
          </div>
        </div>
      </div>
    </GuideRail>
  );
}
