export type RiskLevel = "toxic" | "caution" | "safe";

export interface SourceLink {
  title: string;
  url: string;
}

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
  /** Matched only as whole words, e.g. "ethanol" must not match "phenoxyethanol". */
  wordAliases?: string[];
  /** Matched only when they are the entire ingredient, e.g. "Alcohol". */
  exactAliases?: string[];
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
  /** Pages we opened and that support this entry. Never add an unchecked link. */
  sources?: SourceLink[];
  /** YYYY-MM-DD the sources were last opened. */
  sourcesCheckedAt?: string;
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
  priceTier: "Budget" | "Mid-Range" | "Premium";
  catStatus: PetSafetyStatus;
  dogStatus: PetSafetyStatus;
  summary: string;
  safetyNotes: string;
  watchOutProducts: string[];
  saferLinesChecked: string[];
  lastVerifiedDate: string;
  officialUrl: string;
  isRecommendedAlternative: boolean;
  sources?: SourceLink[];
  sourcesCheckedAt?: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  timeline?: { name: string; pet: string; time: string; then: string; path?: string }[];
  /** A Pin from public/pins, shown for readers to save. */
  image?: { src: string; alt: string };
  /** Amazon product pages whose active ingredients we read. */
  shop?: { name: string; note: string; url: string }[];
  /** Pages on this site worth opening next. */
  links?: { label: string; path: string }[];
}

export interface GuideRecord {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  tag: string;
  /** Show the poison lines above the article text. */
  emergency?: boolean;
  /** Leave out the cleaning picks when the guide has its own product list. */
  hidePicks?: boolean;
  sections: GuideSection[];
  sources?: SourceLink[];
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
  verdict: "toxic" | "caution" | "unknown" | "clean";
  hasMinoxidil: boolean;
  hasXylitol: boolean;
  hasEssentialOilRisk: boolean;
  hasPermethrinOrCleanerRisk: boolean;
}
