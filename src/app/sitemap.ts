import type { MetadataRoute } from "next";
import { getAppBaseUrl } from "@/lib/env";
import { DSE_SECURITIES } from "@/lib/market/seed-dse";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getAppBaseUrl();
  const now = new Date();
  const staticRoutes = [
    "",
    "/markets",
    "/screener",
    "/disclosures",
    "/block-trades",
    "/compare",
    "/pricing",
    "/developers",
    "/auth",
    "/legal/terms",
    "/legal/privacy",
    "/legal/disclosures",
    "/legal/refunds",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: route === "" ? 1.0 : 0.8,
    })),
    ...DSE_SECURITIES.map((sec) => ({
      url: `${baseUrl}/company/${sec.ticker}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
