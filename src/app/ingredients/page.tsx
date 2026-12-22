import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { INGREDIENTS } from "@/lib/data";
import { IngredientDirectoryClient } from "@/components/IngredientDirectoryClient";

export const metadata: Metadata = pageMetadata({
  title: "Cat & Dog Toxic Ingredients Dictionary (Oils, Cleaners, Meds & Foods)",
  description: `Browse ${INGREDIENTS.length} household, skincare, essential oil, and food ingredients rated separately for cats and dogs.`,
  path: "/ingredients/",
});

export default function IngredientsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-sage-700">
          Pet Toxicology Dictionary
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Ingredients Toxic (and Safe) for Cats &amp; Dogs
        </h1>
        <p className="mt-3 text-sm sm:text-base text-ink-700 leading-relaxed">
          Search by common name, INCI botanical name, hidden label alias (like Birch Sugar), or CAS
          number. Each entry lists separate risk ratings for cats and dogs.
        </p>
      </div>

      <div className="mt-8">
        <IngredientDirectoryClient ingredients={INGREDIENTS} />
      </div>
    </div>
  );
}
