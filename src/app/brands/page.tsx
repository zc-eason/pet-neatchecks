import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { BRANDS } from "@/lib/data";
import { BrandDirectoryClient } from "@/components/BrandDirectoryClient";

export const metadata: Metadata = pageMetadata({
  title: "Household Cleaner, Candle & Skincare Pet Safety Directory (2026)",
  description: `Search ${BRANDS.length} popular household cleaners, candles, essential oil brands, and human skincare lines to see if they are safe around cats and dogs.`,
  path: "/brands/",
});

export default function BrandsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-sage-700">
          Brand Safety Directory
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Is Your Household Brand Safe for Cats &amp; Dogs?
        </h1>
        <p className="mt-3 text-sm sm:text-base text-ink-700 leading-relaxed">
          Filter {BRANDS.length} everyday cleaning, home fragrance, skincare, and pet-care brands by
          category or cat-safe status. Because scents and SKUs vary widely, always paste your exact
          bottle label into our scanner.
        </p>
      </div>

      <div className="mt-8">
        <BrandDirectoryClient brands={BRANDS} />
      </div>
    </div>
  );
}
