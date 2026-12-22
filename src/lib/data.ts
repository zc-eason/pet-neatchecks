import ingredientsRaw from "@/data/ingredients.json";
import brandsRaw from "@/data/brands.json";
import guidesRaw from "@/data/guides.json";
import type {
  GuideRecord,
  PetBrandRecord,
  PetIngredientRecord,
} from "@/types";

export const SITE_NAME = "PetCheck by NeatChecks";
export const SITE_TAGLINE =
  "Free Cat & Dog Ingredient Safety Checker (Oils, Cleaners, Skincare & Treats)";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://pet.neatchecks.com";
export const CONTACT_EMAIL = "hello@neatchecks.com";

export const INGREDIENTS: PetIngredientRecord[] =
  ingredientsRaw as PetIngredientRecord[];
export const BRANDS: PetBrandRecord[] = brandsRaw as PetBrandRecord[];
export const GUIDES: GuideRecord[] = guidesRaw as GuideRecord[];

export function getIngredientBySlug(
  slug: string
): PetIngredientRecord | undefined {
  return INGREDIENTS.find((item) => item.slug === slug);
}

export function getBrandBySlug(slug: string): PetBrandRecord | undefined {
  return BRANDS.find((item) => item.slug === slug);
}

export function getGuideBySlug(slug: string): GuideRecord | undefined {
  return GUIDES.find((item) => item.slug === slug);
}

export function getRecommendedBrands(): PetBrandRecord[] {
  return BRANDS.filter((brand) => brand.isRecommendedAlternative);
}

export const SAMPLE_PET_PRESETS = [
  {
    id: "hair-serum-minoxidil",
    label: "Hair Growth Serum (Minoxidil + Peppermint)",
    species: "cat" as const,
    ingredients:
      "Alcohol, Propylene Glycol, Purified Water, Minoxidil (5%), Mentha Piperita Oil, Linalool",
  },
  {
    id: "cleaner-quats-oils",
    label: "Scented Floor Cleaner (Quats + Citrus/Pine)",
    species: "both" as const,
    ingredients:
      "Water, Alkyl Dimethyl Benzyl Ammonium Chloride, Citrus Limon Peel Oil, Pinus Sylvestris Leaf Oil, Lavandula Angustifolia Oil, Parfum",
  },
  {
    id: "keto-peanut-butter",
    label: "Keto Peanut Butter / Gum (Hidden Birch Sugar)",
    species: "dog" as const,
    ingredients:
      "Roasted Peanuts, Birch Sugar, Palm Oil, Cocoa Powder, Cream of Tartar, Sea Salt",
  },
  {
    id: "pet-safe-hocl",
    label: "Vet-Safe Unscented Cleaner (Hypochlorous Acid)",
    species: "both" as const,
    ingredients:
      "Aqua, Hypochlorous Acid, Coco-Glucoside, Glycerin, Aloe Barbadensis Leaf Juice, Tocopherol",
  },
];
