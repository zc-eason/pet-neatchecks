"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { PetBrandRecord } from "@/types";
import { PetStatusBadge } from "@/components/StatusBadges";

const CATEGORIES = [
  "All",
  "Household Cleaner",
  "Candle & Home Fragrance",
  "Human Skincare & Hair",
  "Pet Care & Pest Control",
  "Food & Treats",
];

export function BrandDirectoryClient({ brands }: { brands: PetBrandRecord[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [catSafeOnly, setCatSafeOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((b) => {
      if (category !== "All" && b.productType !== category) return false;
      if (catSafeOnly && b.catStatus !== "safe") return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.productType.toLowerCase().includes(q)
      );
    });
  }, [brands, query, category, catSafeOnly]);

  return (
    <div>
      <div className="soft-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-ink-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brands (e.g. Mrs. Meyer's, Lysol, Rogaine, Febreze, CeraVe)..."
              className="w-full rounded-xl border border-[#d6e7dd] bg-[#f7faf8] pl-10 pr-4 py-2 text-sm text-ink-900 focus:border-sage-600 focus:bg-white focus:outline-none"
            />
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-[#d6e7dd] bg-sage-50/70 px-3.5 py-2 text-xs font-semibold text-sage-800 cursor-pointer">
            <input
              type="checkbox"
              checked={catSafeOnly}
              onChange={(e) => setCatSafeOnly(e.target.checked)}
              className="accent-sage-600"
            />
            Cat-Safe Verified Only
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                category === cat
                  ? "bg-sage-600 text-white"
                  : "border border-[#d6e7dd] bg-white text-ink-700 hover:border-sage-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-ink-500">
        Showing <strong>{filtered.length}</strong> of {brands.length} indexed household &amp;
        skincare brands.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((brand) => (
          <Link
            key={brand.slug}
            href={`/brands/${brand.slug}/`}
            className="soft-card group rounded-2xl p-5 hover:border-sage-600 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold text-ink-900 group-hover:text-sage-700">
                  {brand.name}
                </h2>
                <span className="text-[11px] font-medium text-ink-500 shrink-0">
                  {brand.priceTier}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-sage-700 mt-0.5">
                {brand.productType}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <PetStatusBadge status={brand.catStatus} speciesLabel="Cats" />
                <PetStatusBadge status={brand.dogStatus} speciesLabel="Dogs" />
              </div>
              <p className="mt-3 text-sm text-ink-700 leading-relaxed">
                {brand.summary}
              </p>
            </div>
            <p className="mt-4 text-xs font-semibold text-sage-700">
              See Full Safety Breakdown →
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
