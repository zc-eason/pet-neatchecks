export type RiskLevel = "toxic" | "caution" | "safe";

export type SpeciesMode = "both" | "cat" | "dog";

export type IngredientCategory =
  | "Essential Oil / Terpene"
  | "Human Medication / Skincare"
  | "Cleaner / Disinfectant"
  | "Food / Sweetener"
  | "Botanical / Plant"
  | "Pest Control / Chemical"
  | "Pet-Safe Base";

export interface PetIngredientRecord {
  slug: string;
  commonName: string;
  inciOrChemicalName: string;
  casNumbers: string[];
  aliases: string[];
  excludeIfMatches?: string[];
  category: IngredientCategory;
  catRisk: RiskLevel;
  dogRisk: RiskLevel;
  exposureRoutes: string[];
  flags: string[];
  summary: string;
  whyItMatters: string;
  saferAlternatives: string[];
  faq: { q: string; a: string }[];
}

export type PetSafetyStatus = "safe" | "caution" | "avoid" | "varies";

export type ProductTypeCategory =
  | "Household Cleaner"
  | "Candle & Home Fragrance"
  | "Human Skincare & Hair"
  | "Pet Care & Pest Control"
  | "Food & Treats";

export interface PetBrandRecord {
  slug: string;
  name: string;
  productType: ProductTypeCategory;
  priceTier: "Budget" | "Mid-Range" | "Premium / Vet-Grade";
  catStatus: PetSafetyStatus;
  dogStatus: PetSafetyStatus;
  summary: string;
  safetyNotes: string;
  watchOutProducts: string[];
  saferLinesChecked: string[];
  lastVerifiedDate: string;
  officialUrl: string;
  isRecommendedAlternative: boolean;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideRecord {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  tag: string;
  sections: GuideSection[];
}

export interface ParsedPetMatch {
  rawToken: string;
  ingredient: PetIngredientRecord;
  matchedBy: "cas" | "inci" | "alias";
  effectiveRisk: RiskLevel;
}

export interface PetParseResult {
  species: SpeciesMode;
  totalTokens: number;
  toxicMatches: ParsedPetMatch[];
  cautionMatches: ParsedPetMatch[];
  safeMatches: ParsedPetMatch[];
  unrecognizedTokens: string[];
  verdict: "toxic" | "caution" | "clean";
  hasMinoxidil: boolean;
  hasXylitol: boolean;
  hasEssentialOilRisk: boolean;
  hasPermethrinOrCleanerRisk: boolean;
}
