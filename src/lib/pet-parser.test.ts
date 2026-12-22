import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parsePetIngredientList } from "./pet-parser.ts";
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
  assert.equal(res.verdict, "clean");
  assert.equal(res.toxicMatches.length, 0);
});

test("does not false-flag Water Lily as deadly True Lily for cats", () => {
  const res = parsePetIngredientList("Aqua, Nymphaea Alba (Water Lily) Root Extract", ingredients, "cat");
  assert.equal(res.verdict, "clean");
  assert.equal(res.toxicMatches.length, 0);
});

test("does not false-flag Polyphenols or Tocopherol as disinfectant Phenols", () => {
  const res = parsePetIngredientList("Aqua, Tocopherol, Tea Polyphenols, Butylene Glycol", ingredients, "cat");
  assert.equal(res.verdict, "clean");
  assert.equal(res.toxicMatches.length, 0);
});

test("preserves chemical comma in 1,8-Cineole (Eucalyptus)", () => {
  const res = parsePetIngredientList("Water, 1,8-Cineole, Glycerin", ingredients, "cat");
  assert.equal(res.verdict, "toxic");
  assert.ok(res.toxicMatches.some((m) => m.ingredient.slug === "eucalyptus-oil-cineole"));
});

test("clean vet-safe Hypochlorous Acid cleaner passes cleanly", () => {
  const res = parsePetIngredientList(
    "Aqua, Hypochlorous Acid, Coco-Glucoside, Glycerin, Aloe Barbadensis Leaf Juice",
    ingredients,
    "both"
  );
  assert.equal(res.verdict, "clean");
  assert.equal(res.toxicMatches.length, 0);
  assert.ok(res.safeMatches.length >= 4);
});
