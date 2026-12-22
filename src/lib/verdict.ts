import type { PetParseResult, SpeciesMode } from "../types/index.ts";

const SPECIES_LABEL: Record<SpeciesMode, string> = {
  cat: "Cats",
  dog: "Dogs",
  both: "Cats / Dogs",
};

/** One headline for both the result panel and the share card. */
export function getVerdictHeadline(result: PetParseResult): string {
  const unlisted = result.unrecognizedTokens.length;
  switch (result.verdict) {
    case "toxic":
      return `Toxic Alert for ${SPECIES_LABEL[result.species]}`;
    case "caution":
      return "Caution: Exposure-Dependent Risks Found";
    case "unknown":
      return `Not Enough Data: ${unlisted} of ${result.totalTokens} Not in Our Database`;
    case "clean":
      return "All Items Recognized, No Known Toxins";
  }
}

/** A missing hazard is only good news when every item was recognised. */
export function getAbsentLabel(result: PetParseResult): string {
  return result.unrecognizedTokens.length > 0 ? "No match" : "Not Found";
}
