import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parsePetIngredientList } from "./pet-parser.ts";
import { getAbsentLabel, getVerdictHeadline } from "./verdict.ts";
import type { PetIngredientRecord } from "../types/index.ts";

const ingredients = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "src/data/ingredients.json"), "utf-8")
) as PetIngredientRecord[];

test("detects fatal topical Minoxidil for cats and dogs", () => {
  const res = parsePetIngredientList("Water, Minoxidil (5%), Propylene Glycol", ingredients, "cat");
  assert.equal(res.verdict, "toxic");
  assert.equal(res.hasMinoxidil, true);
  assert.ok(res.toxicMatches.some((m) => m.ingredient.slug === "minoxidil"));
  assert.ok(res.toxicMatches.some((m) => m.ingredient.slug === "propylene-glycol"));
});

test("detects hidden Xylitol alias 'Birch Sugar' as toxic for dogs", () => {
  const res = parsePetIngredientList("Peanuts, Birch Sugar, Sea Salt", ingredients, "dog");
  assert.equal(res.verdict, "toxic");
  assert.equal(res.hasXylitol, true);
  assert.ok(res.toxicMatches.some((m) => m.ingredient.slug === "xylitol-birch-sugar"));
});

test("distinguishes Permethrin as toxic for cats but caution for dogs", () => {
  const catRes = parsePetIngredientList("Permethrin 45%", ingredients, "cat");
  const dogRes = parsePetIngredientList("Permethrin 45%", ingredients, "dog");
  assert.equal(catRes.verdict, "toxic");
  assert.equal(dogRes.verdict, "caution");
});

test("does not false-flag Green Tea Extract as Tea Tree Oil", () => {
  const res = parsePetIngredientList(
    "Aqua, Camellia Sinensis (Green Tea) Leaf Extract, Glycerin",
    ingredients,
    "cat"
  );
  assert.equal(res.verdict, "unknown");
  assert.equal(res.toxicMatches.length, 0);
});

test("does not false-flag Water Lily as deadly True Lily for cats", () => {
  const res = parsePetIngredientList("Aqua, Nymphaea Alba (Water Lily) Root Extract", ingredients, "cat");
  assert.equal(res.verdict, "unknown");
  assert.equal(res.toxicMatches.length, 0);
});

test("does not false-flag Polyphenols or Tocopherol as disinfectant Phenols", () => {
  const res = parsePetIngredientList("Aqua, Tocopherol, Tea Polyphenols, Butylene Glycol", ingredients, "cat");
  assert.equal(res.verdict, "unknown");
  assert.equal(res.toxicMatches.length, 0);
});

test("preserves chemical comma in 1,8-Cineole (Eucalyptus)", () => {
  const res = parsePetIngredientList("Water, 1,8-Cineole, Glycerin", ingredients, "cat");
  assert.equal(res.verdict, "toxic");
  assert.ok(res.toxicMatches.some((m) => m.ingredient.slug === "eucalyptus-oil-cineole"));
});

test("fully recognised Hypochlorous Acid cleaner is clean", () => {
  const res = parsePetIngredientList(
    "Aqua, Hypochlorous Acid, Coco-Glucoside, Glycerin",
    ingredients,
    "both"
  );
  assert.equal(res.verdict, "clean");
  assert.equal(res.toxicMatches.length, 0);
  assert.ok(res.safeMatches.length >= 4);
});

const slugs = (input: string, species: "cat" | "dog" | "both" = "both") => {
  const res = parsePetIngredientList(input, ingredients, species);
  return [...res.toxicMatches, ...res.cautionMatches].map((m) => m.ingredient.slug).sort();
};
const verdict = (input: string, species: "cat" | "dog" | "both" = "both") =>
  parsePetIngredientList(input, ingredients, species).verdict;

test("an unknown item is never reported as clean", () => {
  for (const input of ["banana phone", "Aqua, Mysterium Extract", "Rose Water", "Water Lily", "!!!"]) {
    assert.equal(verdict(input), "unknown", input);
  }
});

test("a safe word cannot hide a hazard in the same item", () => {
  assert.deepEqual(slugs("Glycerin and Xylitol"), ["xylitol-birch-sugar"]);
  assert.deepEqual(slugs("Purified Water Minoxidil"), ["minoxidil"]);
  assert.ok(slugs("Minoxidil 5% in aloe barbadensis leaf juice").includes("minoxidil"));
  assert.deepEqual(slugs("Green tea and tea tree oil"), ["tea-tree-oil-melaleuca"]);
  assert.deepEqual(slugs("Erythritol and Xylitol"), ["xylitol-birch-sugar"]);
});

test("reports every hazard named in one item", () => {
  assert.deepEqual(slugs("Ibuprofen with acetaminophen"), [
    "acetaminophen-paracetamol",
    "ibuprofen-naproxen",
  ]);
});

test("previously missing toxins are flagged toxic for the right species", () => {
  const cases: Array<[string, "cat" | "dog", string]> = [
    ["Acetaminophen 500 mg", "cat", "toxic"],
    ["Paracetamol", "dog", "toxic"],
    ["Tylenol", "cat", "toxic"],
    ["Ibuprofen", "dog", "toxic"],
    ["Naproxen Sodium", "cat", "toxic"],
    ["Aspirin", "cat", "toxic"],
    ["Acetylsalicylic Acid", "dog", "toxic"],
    ["Macadamia nuts", "dog", "toxic"],
    ["Macadamia nuts", "cat", "caution"],
    ["Baclofen", "dog", "toxic"],
    ["Alpha Lipoic Acid", "cat", "toxic"],
    ["Calcipotriene", "dog", "toxic"],
    ["Calcipotriol", "cat", "toxic"],
    ["Alcohol", "cat", "caution"],
    ["Ethanol", "dog", "caution"],
    ["Alcohol Denat.", "dog", "caution"],
    ["Tea Tree", "cat", "toxic"],
    ["Milk Chocolate", "dog", "toxic"],
    ["Garlic", "cat", "toxic"],
  ];
  for (const [input, species, expected] of cases) {
    assert.equal(verdict(input, species), expected, `${input} / ${species}`);
  }
});

test("look-alike names are left unlisted, not flagged and not clean", () => {
  for (const input of [
    "Cetearyl Alcohol",
    "Phenoxyethanol",
    "Polyethylene Glycol",
    "Lily of the Valley",
    "Alcohol-Free Base",
    "Macadamia Ternifolia Seed Oil",
  ]) {
    assert.deepEqual(slugs(input), [], input);
    assert.equal(verdict(input), "unknown", input);
  }
});

test("longer chemical names do not also match the shorter name inside them", () => {
  assert.deepEqual(slugs("Ethylene Glycol Monobutyl Ether"), ["glycol-ethers-butoxyethanol"]);
  assert.deepEqual(slugs("Ethylene Glycol"), ["ethylene-glycol"]);
});

test("base ingredients still match with percentages, INCI pairs and modifiers", () => {
  for (const input of ["Aqua (Water)", "Glycerin 5%", "Organic Vegetable Glycerin", "Water/Aqua"]) {
    assert.equal(verdict(input), "clean", input);
  }
});

test("CAS numbers match exactly", () => {
  assert.deepEqual(slugs("CAS 38304-91-5"), ["minoxidil"]);
  assert.deepEqual(slugs("138304-91-5"), []);
});

test("every name of every hazard finds that hazard", () => {
  for (const item of ingredients) {
    if (item.category === "Pet-Safe Base") continue;
    const names = [
      item.commonName,
      item.inciOrChemicalName,
      ...item.aliases,
      ...item.casNumbers,
      ...(item.wordAliases ?? []),
      ...(item.exactAliases ?? []),
    ];
    for (const name of names) {
      const res = parsePetIngredientList(name, ingredients, "both");
      assert.notEqual(res.verdict, "unknown", `${item.slug}: ${name}`);
      assert.notEqual(res.verdict, "clean", `${item.slug}: ${name}`);
    }
  }
});

test("headline and chips never sound safe while items are unlisted", () => {
  const unknown = parsePetIngredientList("Water, banana phone", ingredients, "both");
  assert.equal(getVerdictHeadline(unknown), "Not Enough Data: 1 of 2 Not in Our Database");
  assert.equal(getAbsentLabel(unknown), "No match");
  const clean = parsePetIngredientList("Water, Glycerin", ingredients, "both");
  assert.match(getVerdictHeadline(clean), /All Items Recognized/);
  assert.equal(getAbsentLabel(clean), "Not Found");
});
