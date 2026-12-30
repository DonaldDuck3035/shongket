import { GuideRail } from "@/components/cf/primitives";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <GuideRail className="py-14" showBottomBorder={false}>
      <article className="mx-auto max-w-3xl space-y-5 text-sm leading-relaxed text-[var(--fg-300)]">
        <h1 className="text-4xl font-medium tracking-[-0.025em] text-[var(--fg-200)]">Privacy Policy</h1>
        <p>Shongket minimizes personal data collection and enforces strict tenant isolation (Row-Level Security) on BO portfolio lots, alert rules, notifications, invoices, and API keys.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">Encryption & Access Control</h2>
        <p>Passwords are stored exclusively as salted `scrypt` digests. Cloud state persisted via Vercel Blob is encrypted at rest using AES-256-GCM. You may export a full JSON copy of your data or permanently delete your account inside Terminal Settings.</p>
        <h2 className="text-lg font-medium text-[var(--fg-200)] pt-2">Email Preferences</h2>
        <p>All transactional alert emails include RFC 8058 one-click `List-Unsubscribe-Post` headers.</p>
      </article>
    </GuideRail>
  );
}
