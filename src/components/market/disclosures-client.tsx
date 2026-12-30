"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PillTabs, StatusBadge } from "@/components/cf/primitives";
import { usePreferences } from "@/components/cf/theme-provider";
import type { PsiCategory, PsiDisclosure } from "@/lib/types";

const CATEGORIES: ("ALL" | PsiCategory)[] = [
  "ALL",
  "DIVIDEND",
  "QUARTERLY_EPS",
  "SPOT_MARKET",
  "INSIDER_FILING",
  "AUDIT_NOTICE",
  "Z_CATEGORY",
  "REGULATORY",
  "RECORD_DATE",
];

export function DisclosuresClient({ disclosures }: { disclosures: PsiDisclosure[] }) {
  const { locale, setLocale } = usePreferences();
  const [category, setCategory] = useState<"ALL" | PsiCategory>("ALL");

  const filtered = useMemo(
    () => (category === "ALL" ? disclosures : disclosures.filter((d) => d.category === category)),
    [disclosures, category]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                category === cat
                  ? "border-[var(--accent-100)] bg-[var(--accent-100)] text-[#fffbf5]"
                  : "border-[var(--border-100)] text-[var(--fg-300)] hover:text-[var(--fg-100)]"
              }`}
            >
              {cat.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        <PillTabs
          compact
          value={locale}
          onChange={setLocale}
          options={[
            { value: "en", label: "English" },
            { value: "bn", label: "বাংলা" },
          ]}
        />
      </div>

      <div className="space-y-3">
        {filtered.map((d) => (
          <article
            key={d.id}
            className="rounded-sm border border-[var(--border-100)] bg-[var(--bg-content)] p-5 hover:border-[var(--border-200)] transition-colors"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <Link
                  href={d.ticker === "MARKET" ? "/markets" : `/company/${d.ticker}`}
                  className="font-semibold text-[var(--accent-100)] hover:underline"
                >
                  {d.ticker}
                </Link>
                <span className="text-[var(--fg-300)]">· {d.companyName}</span>
                <StatusBadge
                  tone={
                    d.severity === "critical"
                      ? "down"
                      : d.severity === "positive"
                      ? "up"
                      : d.severity === "warning"
                      ? "amber"
                      : "blue"
                  }
                >
                  {d.category.replace(/_/g, " ")}
                </StatusBadge>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[var(--fg-300)]">
                {d.publishedAtBst} · {d.sourceRef}
              </span>
            </div>
            <h2 className="mt-2.5 text-lg font-medium text-[var(--fg-200)]">
              {locale === "bn" ? d.titleBn : d.titleEn}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-300)]">
              {locale === "bn" ? d.summaryBn : d.summaryEn}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
