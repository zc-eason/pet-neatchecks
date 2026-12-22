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

// Words that do not change what a base ingredient is ("organic glycerin").
const NEUTRAL_MODIFIERS =
  /\b(organic|natural|pure|purified|filtered|distilled|deionized|vegetable|certified|usp)\b/g;
const CONCENTRATION = /\(?\s*[<>~≤≥]?\s*\d+(?:\.\d+)?\s*%\s*\)?/g;

function hasTerm(text: string, term: string, wholeWord: boolean): number {
  if (!wholeWord) return text.indexOf(term);
  const match = new RegExp(
    `(^|[^a-z0-9-])${escapeRegex(term)}(?=$|[^a-z0-9-])`
  ).exec(text);
  return match ? match.index + match[1].length : -1;
}

interface Term {
  item: PetIngredientRecord;
  term: string;
  matchedBy: ParsedPetMatch["matchedBy"];
  wholeWord: boolean;
}

function termsFor(item: PetIngredientRecord): Term[] {
  const make = (
    values: string[],
    matchedBy: Term["matchedBy"],
    forceWholeWord = false
  ): Term[] =>
    values
      .map(normalizeText)
      .filter(Boolean)
      .map((term) => ({
        item,
        term,
        matchedBy,
        wholeWord: forceWholeWord || term.length <= 5,
      }));

  return [
    ...make(item.casNumbers, "cas", true),
    ...make([item.inciOrChemicalName], "inci"),
    ...make([item.commonName, ...item.aliases], "alias"),
    ...make(item.wordAliases ?? [], "alias", true),
  ];
}

/**
 * Finds EVERY hazard named in one token, so "Glycerin and Xylitol" or
 * "Minoxidil in aloe vera gel" can never be hidden by a safe ingredient.
 * Longer names win over shorter ones they contain ("ethylene glycol monobutyl
 * ether" is not also reported as "ethylene glycol").
 */
function matchHazards(
  rawToken: string,
  dictionary: PetIngredientRecord[],
  species: SpeciesMode
): ParsedPetMatch[] {
  const normalized = normalizeText(rawToken);
  const bare = normalized.replace(CONCENTRATION, " ").replace(/\s+/g, " ").trim();
  const claimed: Array<[number, number]> = [];
  const found = new Map<string, ParsedPetMatch>();

  const add = (item: PetIngredientRecord, matchedBy: Term["matchedBy"]) => {
    if (found.has(item.slug)) return;
    found.set(item.slug, {
      rawToken,
      ingredient: item,
      matchedBy,
      effectiveRisk: getEffectiveRisk(item, species),
    });
  };

  const terms = dictionary
    .flatMap(termsFor)
    .sort((a, b) => b.term.length - a.term.length);

  for (const { item, term, matchedBy, wholeWord } of terms) {
    // Blank out look-alike names, keeping positions, instead of skipping the
    // whole token: "green tea and tea tree oil" must still find tea tree oil.
    let text = normalized;
    for (const phrase of item.excludeIfMatches ?? []) {
      const excluded = normalizeText(phrase);
      if (excluded) text = text.replaceAll(excluded, "\u0000".repeat(excluded.length));
    }
    for (const [start, end] of claimed) {
      text = text.slice(0, start) + "\u0000".repeat(end - start) + text.slice(end);
    }
    const index = hasTerm(text, term, wholeWord);
    if (index === -1) continue;
    claimed.push([index, index + term.length]);
    add(item, matchedBy);
  }

  for (const item of dictionary) {
    if ((item.exactAliases ?? []).some((alias) => normalizeText(alias) === bare)) {
      add(item, "alias");
    }
  }

  return [...found.values()];
}

/**
 * A token is only "safe" when the whole of it is a known base ingredient.
 * "Rose water" or "water lily" must not pass because they contain "water".
 */
function matchSafeBase(
  rawToken: string,
  dictionary: PetIngredientRecord[],
  species: SpeciesMode
): ParsedPetMatch | null {
  const clean = (value: string) =>
    normalizeText(value)
      .replace(CONCENTRATION, " ")
      .replace(NEUTRAL_MODIFIERS, " ")
      .replace(/\s+/g, " ")
      .trim();
  const normalized = clean(rawToken);
  const parts = [normalized, ...normalized.split(/[()/]/).map((p) => p.trim())].filter(
    Boolean
  );

  for (const item of dictionary) {
    const names = new Map<string, Term["matchedBy"]>();
    for (const { term, matchedBy } of termsFor(item)) {
      if (!names.has(clean(term))) names.set(clean(term), matchedBy);
    }
    names.delete("");
    const whole = names.get(normalized);
    const everyPart = parts.slice(1).every((part) => names.has(part));
    if (whole || (parts.length > 1 && everyPart)) {
      return {
        rawToken,
        ingredient: item,
        matchedBy: whole ?? "alias",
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
  const safeBases = dictionary.filter((item) => item.category === "Pet-Safe Base");
  const hazards = dictionary.filter((item) => item.category !== "Pet-Safe Base");

  for (const token of tokens) {
    const matches = matchHazards(token, hazards, species);
    if (matches.length === 0) {
      const base = matchSafeBase(token, safeBases, species);
      if (!base) {
        unrecognizedTokens.push(token);
        continue;
      }
      matches.push(base);
    }

    for (const match of matches) {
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

  // "clean" requires that every single item was recognised as safe.
  let verdict: PetParseResult["verdict"] = "clean";
  if (toxicMatches.length > 0) {
    verdict = "toxic";
  } else if (cautionMatches.length > 0) {
    verdict = "caution";
  } else if (unrecognizedTokens.length > 0 || tokens.length === 0) {
    verdict = "unknown";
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
