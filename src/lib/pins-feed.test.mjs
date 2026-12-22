import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";

// The Pages bundler imports JSON without an import attribute; Node needs one.
const source = readFileSync("functions/pins.xml.js", "utf8").replace(/^import pins.*$/m, "const pins = [];");
const { buildFeed } = await import("data:text/javascript," + encodeURIComponent(source));
const pins = JSON.parse(readFileSync("src/data/pins.json", "utf8"));
const count = (xml) => xml.split("<item>").length - 1;

test("pins stay hidden until their publish time", () => {
  const second = new Date(pins[1].publishAt).getTime();
  assert.equal(count(buildFeed(pins, new Date("2020-01-01"))), 0);
  assert.equal(count(buildFeed(pins, new Date(second - 1))), 1);
  assert.equal(count(buildFeed(pins, new Date(second))), 2);
  assert.equal(count(buildFeed(pins, new Date("2100-01-01"))), pins.length);
});

test("every pin has an image, valid text lengths and a site path", () => {
  assert.equal(new Set(pins.map((p) => p.slug)).size, pins.length);
  for (const pin of pins) {
    const file = `public/pins/${pin.slug}.png`;
    assert.ok(existsSync(file), file);
    assert.equal(statSync(file).size, pin.bytes, `${pin.slug}: run scripts/make-pins.cjs`);
    assert.ok(pin.title.length <= 100 && pin.description.length <= 500, pin.slug);
    assert.match(pin.path, /^\/([a-z0-9-]+\/)*$/);
    assert.ok(!Number.isNaN(Date.parse(pin.publishAt)), pin.slug);
  }
});

test("feed text is escaped", () => {
  const xml = buildFeed([{ ...pins[0], title: "A & B <c>" }], new Date("2100-01-01"));
  assert.ok(xml.includes("A &#38; B &#60;c&#62;"));
});
