import type { MetadataRoute } from "next";
import { BRANDS, GUIDES, INGREDIENTS, SITE_URL } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // Real content dates only. A build date on every URL teaches crawlers to
  // ignore lastmod, so pages without a known date simply omit it.
  const latest = (dates: (string | undefined)[]) =>
    dates.filter((d): d is string => Boolean(d)).sort().at(-1);
  const guidesUpdated = latest(GUIDES.map((g) => g.updatedAt));
  const ingredientsUpdated = latest(INGREDIENTS.map((i) => i.sourcesCheckedAt));

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/brands/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/ingredients/`, lastModified: ingredientsUpdated, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/guides/`, lastModified: guidesUpdated, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/about/`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/disclaimer/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy/`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const brandRoutes: MetadataRoute.Sitemap = BRANDS.map((brand) => ({
    url: `${SITE_URL}/brands/${brand.slug}/`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const ingredientRoutes: MetadataRoute.Sitemap = INGREDIENTS.map((item) => ({
    url: `${SITE_URL}/ingredients/${item.slug}/`,
    lastModified: item.sourcesCheckedAt,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const guideRoutes: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: `${SITE_URL}/guides/${guide.slug}/`,
    lastModified: guide.updatedAt,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...brandRoutes, ...ingredientRoutes, ...guideRoutes];
}
