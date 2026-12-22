import Link from "next/link";
import { ArrowRight, ExternalLink, ShieldCheck } from "lucide-react";
import { getBrandBySlug, getRecommendedBrands } from "@/lib/data";
import {
  AMAZON_ASSOCIATE_TAG,
  FEATURED_PET_PICKS,
  getBrandAmazonUrl,
  getBrandShopLink,
} from "@/lib/affiliate";

interface SaferAlternativesBoxProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  excludeSlug?: string;
  maxItems?: number;
  compact?: boolean;
}

export function SaferAlternativesBox({
  eyebrow = "Cleaner Switches",
  heading = "Fragrance-Free Household Picks",
  subtitle = "Options sold without quats, phenols or added fragrance, based on published product information. Always scan the exact label.",
  excludeSlug,
  maxItems = 3,
  compact = false,
}: SaferAlternativesBoxProps) {
  const curated = FEATURED_PET_PICKS.filter((p) => p.brandSlug !== excludeSlug)
    .map((pick) => {
      const brand = getBrandBySlug(pick.brandSlug);
      if (!brand) return null;
      return { pick, brand };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const fallback = getRecommendedBrands().filter(
    (b) =>
      b.slug !== excludeSlug &&
      !curated.some((entry) => entry.brand.slug === b.slug)
  );

  const items = [
    ...curated,
    ...fallback.map((brand) => ({
      pick: {
        brandSlug: brand.slug,
        badge: brand.priceTier,
        highlight: brand.summary,
        preferAmazon: true,
      },
      brand,
    })),
  ].slice(0, maxItems);

  return (
    <div
      className={`rounded-2xl border border-sage-200 bg-sage-50/70 ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sage-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            {eyebrow}
          </p>
          <h3 className="mt-1 font-serif text-lg sm:text-xl font-bold text-ink-900">
            {heading}
          </h3>
          {subtitle && (
            <p className="mt-1 text-xs text-ink-700 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
        <Link
          href="/guides/best-pet-safe-cleaners-candles-2026/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-sage-700 hover:underline shrink-0"
        >
          Full Safety Guide <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div
        className={`mt-4 grid gap-3 ${
          items.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"
        }`}
      >
        {items.map(({ pick, brand }) => {
          const shop = getBrandShopLink(brand, pick.preferAmazon);
          const amazonUrl = getBrandAmazonUrl(brand);
          const showSecondaryAmazon =
            amazonUrl && !shop.url.includes("amazon.com");

          return (
            <div
              key={brand.slug}
              className="flex flex-col justify-between rounded-xl border border-[#d6e8de] bg-white p-4 shadow-sm/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                    {pick.badge}
                  </span>
                  <span className="text-[11px] font-medium text-ink-500">
                    {brand.priceTier}
                  </span>
                </div>

                <Link
                  href={`/brands/${brand.slug}/`}
                  className="mt-2 block font-serif text-base font-bold text-ink-900 hover:text-sage-700 transition"
                >
                  {brand.name}
                </Link>
                <p className="text-[11px] font-medium text-emerald-700">
                  {brand.productType}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-700">
                  {pick.highlight}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#ebf3ee] flex flex-wrap items-center gap-2">
                <a
                  href={shop.url}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-sage-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sage-700 transition whitespace-nowrap"
                >
                  {shop.label}
                  <ExternalLink className="h-3 w-3" />
                </a>

                {showSecondaryAmazon ? (
                  <a
                    href={amazonUrl}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-lg border border-[#cfe2d7] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-700 hover:border-sage-600 transition"
                  >
                    Amazon
                  </a>
                ) : (
                  <Link
                    href={`/brands/${brand.slug}/`}
                    className="inline-flex items-center justify-center rounded-lg border border-[#cfe2d7] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-700 hover:border-sage-600 transition"
                  >
                    Review
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-ink-500">
        {AMAZON_ASSOCIATE_TAG
          ? "As an Amazon Associate we earn from qualifying purchases, at no extra cost to you. This never influences our toxicity ratings."
          : "We do not currently earn a commission on these links."}{" "}
        <Link
          href="/disclaimer/#affiliate-disclosure"
          className="underline hover:text-sage-700"
        >
          Learn more
        </Link>
        .
      </p>
    </div>
  );
}
