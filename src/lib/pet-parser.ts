import type {
  PetIngredientRecord,
  PetParseResult,
  ParsedPetMatch,
  RiskLevel,
  SpeciesMode,
} from "../types/index.ts";

const CHEMICAL_COMMA_PLACEHOLDER = "___CHEM_COMMA___";

const RISK_PRIORITY: Record<RiskLevel, number> = {
  toxic: 3,
  caution: 2,
  safe: 1,
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[（【\[]/g, "(")
    .replace(/[）】\]]/g, ")")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getEffectiveRisk(
  item: Pick<PetIngredientRecord, "catRisk" | "dogRisk">,
  species: SpeciesMode
): RiskLevel {
  if (species === "cat") return item.catRisk;
  if (species === "dog") return item.dogRisk;
  return RISK_PRIORITY[item.catRisk] >= RISK_PRIORITY[item.dogRisk]
    ? item.catRisk
    : item.dogRisk;
}

function tokenizeIngredients(rawInput: string): string[] {
  if (!rawInput || !rawInput.trim()) return [];

  let cleaned = rawInput
    .replace(
      /^\s*(active\s+ingredients?|inactive\s+ingredients?|ingredients?|inci(\s+list)?|contains)\s*[:：]\s*/gi,
      ""
    )
    .replace(/\r\n/g, "\n");

  // Protect chemical commas such as "1,8-cineole" or "2,4-dichlorophenol"
  cleaned = cleaned.replace(/(\d),(?=\d)/g, `$1${CHEMICAL_COMMA_PLACEHOLDER}`);

  return cleaned
    .split(/[,，;；\n•·]+/)
    .map((part) => part.replaceAll(CHEMICAL_COMMA_PLACEHOLDER, ",").trim())
    .map((part) =>
      part
        .replace(/^\s*[-*•]\s*/, "")
        .replace(/\(\s*\d+(?:\.\d+)?\s*%\s*\)/g, "")
        .replace(/\.$/, "")
        .trim()
    )
    .filter((part) => part.length > 0);
}

function matchesExclusion(
  normalizedToken: string,
  ingredient: PetIngredientRecord
): boolean {
  if (!ingredient.excludeIfMatches || ingredient.excludeIfMatches.length === 0) {
    return false;
  }
  return ingredient.excludeIfMatches.some((excl) =>
    normalizedToken.includes(normalizeText(excl))
  );
}

function matchSingleToken(
  rawToken: string,
  dictionary: PetIngredientRecord[],
  species: SpeciesMode
): ParsedPetMatch | null {
  const normalized = normalizeText(rawToken);
  if (!normalized) return null;

  // Priority 1: Exact CAS number match
  for (const item of dictionary) {
    if (matchesExclusion(normalized, item)) continue;
    for (const cas of item.casNumbers) {
      const casNorm = normalizeText(cas);
      if (casNorm && normalized.includes(casNorm)) {
        return {
          rawToken,
          ingredient: item,
          matchedBy: "cas",
          effectiveRisk: getEffectiveRisk(item, species),
        };
      }
    }
  }

  // Priority 2: Exact normalized INCI or common name match
  for (const item of dictionary) {
    if (matchesExclusion(normalized, item)) continue;
    if (
      normalized === normalizeText(item.inciOrChemicalName) ||
      normalized === normalizeText(item.commonName)
    ) {
      return {
        rawToken,
        ingredient: item,
        matchedBy: "inci",
        effectiveRisk: getEffectiveRisk(item, species),
      };
    }
  }

  // Priority 3: Longest-first alias & chemical name matching
  const candidates: Array<{
    item: PetIngredientRecord;
    term: string;
    matchedBy: "inci" | "alias";
  }> = [];

  for (const item of dictionary) {
    if (matchesExclusion(normalized, item)) continue;
    candidates.push({
      item,
      term: normalizeText(item.inciOrChemicalName),
      matchedBy: "inci",
    });
    candidates.push({
      item,
      term: normalizeText(item.commonName),
      matchedBy: "alias",
    });
    for (const alias of item.aliases) {
      candidates.push({ item, term: normalizeText(alias), matchedBy: "alias" });
    }
  }

  candidates.sort((a, b) => b.term.length - a.term.length);

  for (const { item, term, matchedBy } of candidates) {
    if (!term) continue;
    if (term.length <= 5) {
      const boundaryRegex = new RegExp(
        `(^|[^a-z0-9-])${escapeRegex(term)}($|[^a-z0-9-])`,
        "i"
      );
      if (boundaryRegex.test(normalized)) {
        return {
          rawToken,
          ingredient: item,
          matchedBy,
          effectiveRisk: getEffectiveRisk(item, species),
        };
      }
    } else if (normalized.includes(term)) {
      return {
        rawToken,
        ingredient: item,
        matchedBy,
        effectiveRisk: getEffectiveRisk(item, species),
      };
    }
  }

  return null;
}

export function parsePetIngredientList(
  rawInput: string,
  dictionary: PetIngredientRecord[],
  species: SpeciesMode = "both"
): PetParseResult {
  const tokens = tokenizeIngredients(rawInput);

  const toxicMatches: ParsedPetMatch[] = [];
  const cautionMatches: ParsedPetMatch[] = [];
  const safeMatches: ParsedPetMatch[] = [];
  const unrecognizedTokens: string[] = [];
  const seenSlugs = new Set<string>();

  for (const token of tokens) {
    const match = matchSingleToken(token, dictionary, species);
    if (!match) {
      unrecognizedTokens.push(token);
      continue;
    }

    if (seenSlugs.has(match.ingredient.slug)) continue;
    seenSlugs.add(match.ingredient.slug);

    if (match.effectiveRisk === "toxic") {
      toxicMatches.push(match);
    } else if (match.effectiveRisk === "caution") {
      cautionMatches.push(match);
    } else {
      safeMatches.push(match);
    }
  }

  const allMatches = [...toxicMatches, ...cautionMatches, ...safeMatches];
  const slugs = new Set(allMatches.map((m) => m.ingredient.slug));

  const hasMinoxidil = slugs.has("minoxidil");
  const hasXylitol = slugs.has("xylitol-birch-sugar");
  const hasEssentialOilRisk = [...toxicMatches, ...cautionMatches].some(
    (m) => m.ingredient.category === "Essential Oil / Terpene"
  );
  const hasPermethrinOrCleanerRisk = [...toxicMatches, ...cautionMatches].some(
    (m) =>
      m.ingredient.category === "Cleaner / Disinfectant" ||
      m.ingredient.category === "Pest Control / Chemical"
  );

  let verdict: "toxic" | "caution" | "clean" = "clean";
  if (toxicMatches.length > 0) {
    verdict = "toxic";
  } else if (cautionMatches.length > 0) {
    verdict = "caution";
  }

  return {
    species,
    totalTokens: tokens.length,
    toxicMatches,
    cautionMatches,
    safeMatches,
    unrecognizedTokens,
    verdict,
    hasMinoxidil,
    hasXylitol,
    hasEssentialOilRisk,
    hasPermethrinOrCleanerRisk,
  };
}
