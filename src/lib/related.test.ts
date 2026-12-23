import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getNeighbors } from "./related.ts";

type Entry = { slug: string; group: string };

function linksIn(items: Entry[]): Map<string, number> {
  const count = new Map(items.map((item) => [item.slug, 0]));
  for (const item of items) {
    for (const other of getNeighbors(items, item.slug, (i) => i.group)) {
      count.set(other.slug, (count.get(other.slug) ?? 0) + 1);
    }
  }
  return count;
}

const load = (file: string, key: string): Entry[] =>
  JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), "utf8")).map(
    (item: Record<string, string>) => ({ slug: item.slug, group: item[key] })
  );

test("every brand and ingredient is linked from four sibling pages", () => {
  for (const items of [load("brands", "productType"), load("ingredients", "category")]) {
    assert.deepEqual([...new Set(linksIn(items).values())], [4]);
  }
});

test("prefers the same group, never links to itself, and handles short lists", () => {
  const items = ["a", "b", "a", "b", "a", "a", "a"].map((group, i) => ({ slug: `s${i}`, group }));
  assert.deepEqual(
    getNeighbors(items, "s4", (i) => i.group).map((i) => i.slug),
    ["s5", "s2", "s6", "s0"]
  );
  const two = items.slice(0, 2);
  assert.deepEqual(getNeighbors(two, "s0", (i) => i.group).map((i) => i.slug), ["s1"]);
  assert.deepEqual(getNeighbors(two.slice(0, 1), "s0", (i) => i.group), []);
  assert.deepEqual(getNeighbors(items, "missing", (i) => i.group), []);
});
