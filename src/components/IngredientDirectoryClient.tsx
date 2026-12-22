"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { PetIngredientRecord } from "@/types";
import { RiskBadge } from "@/components/StatusBadges";

export function IngredientDirectoryClient({
  ingredients,
}: {
  ingredients: PetIngredientRecord[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "cat-toxic" | "dog-toxic" | "safe">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ingredients.filter((item) => {
      if (filter === "cat-toxic" && item.catRisk !== "toxic") return false;
      if (filter === "dog-toxic" && item.dogRisk !== "toxic") return false;
      if (filter === "safe" && (item.catRisk !== "safe" || item.dogRisk !== "safe"))
        return false;
      if (!q) return true;
      return (
        item.commonName.toLowerCase().includes(q) ||
        item.inciOrChemicalName.toLowerCase().includes(q) ||
        item.aliases.some((a) => a.toLowerCase().includes(q)) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [ingredients, query, filter]);

  return (
    <div>
      <div className="soft-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-ink-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, alias, or CAS (e.g. Minoxidil, Birch Sugar, Tea Tree, Quats, Lily)..."
            className="w-full rounded-xl border border-[#d6e7dd] bg-[#f7faf8] pl-10 pr-4 py-2 text-sm text-ink-900 focus:border-sage-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all" as const, label: "All Entries" },
            { id: "cat-toxic" as const, label: "Toxic to Cats" },
            { id: "dog-toxic" as const, label: "Toxic to Dogs" },
            { id: "safe" as const, label: "Pet-Safe Bases" },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                filter === btn.id
                  ? "bg-sage-600 text-white"
                  : "border border-[#d6e7dd] bg-white text-ink-700 hover:border-sage-600"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-ink-500">
        Showing <strong>{filtered.length}</strong> of {ingredients.length} pet toxicology entries.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <Link
            key={item.slug}
            href={`/ingredients/${item.slug}/`}
            className="soft-card group rounded-2xl p-5 hover:border-sage-600 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-sage-700">
                  {item.category}
                </span>
                {item.casNumbers[0] && (
                  <span className="font-mono text-[10px] text-ink-500">
                    CAS {item.casNumbers[0]}
                  </span>
                )}
              </div>
              <h2 className="mt-1.5 font-serif text-lg font-bold text-ink-900 group-hover:text-sage-700">
                {item.commonName}
              </h2>
              <p className="text-xs text-ink-500">{item.inciOrChemicalName}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <RiskBadge level={item.catRisk} prefix="Cats" />
                <RiskBadge level={item.dogRisk} prefix="Dogs" />
              </div>
              <p className="mt-3 text-sm text-ink-700 leading-relaxed line-clamp-3">
                {item.summary}
              </p>
            </div>
            <p className="mt-4 text-xs font-semibold text-sage-700">
              Read Safety Profile →
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
