import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const ASCII_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CAS_RE = /^\d{2,7}-\d{2}-\d$/;
const RISK_LEVELS = new Set(["toxic", "caution", "safe"]);
const SAFETY_STATUSES = new Set(["safe", "caution", "avoid", "varies"]);
const PRICE_TIERS = new Set(["Budget", "Mid-Range", "Premium"]);

function loadJson(relPath) {
  const full = path.join(root, relPath);
  return JSON.parse(fs.readFileSync(full, "utf-8"));
}

// Hazards still waiting for a matched source; their pages say "Not Verified".
// Remove a slug once sources are added. Do not add new entries here.
const UNSOURCED_HAZARDS = new Set([
  "glycol-ethers-butoxyethanol",
]);
const SOURCE_HOSTS = new Set([
  "www.aspca.org",
  "www.fda.gov",
  "www.merckvetmanual.com",
  "www.petpoisonhelpline.com",
  "vcahospitals.com",
  "www.ecfr.gov",
  "www.epa.gov",
  "pubmed.ncbi.nlm.nih.gov",
]);
// Makers' own pages: fine for what a product contains, not for whether it is safe.
const PRODUCT_SOURCE_HOSTS = new Set([
  ...SOURCE_HOSTS,
  "branchbasics.com",
  "earthbath.com",
  "www.cerave.com",
  "www.forceofnatureclean.com",
  "www.rescuedisinfectants.com",
  "www.seventhgeneration.com",
]);

function checkSources(label, sources, hosts = SOURCE_HOSTS) {
  for (const { title, url } of sources ?? []) {
    if (!title?.trim() || !URL.canParse(url) || !hosts.has(new URL(url).hostname)) {
      errors.push(`${label}: source must have a title and an approved https URL (${url})`);
    }
  }
}

const ingredients = loadJson("src/data/ingredients.json");
const ingSlugs = new Set();
for (const [idx, item] of ingredients.entries()) {
  const label = `ingredients[${idx}] (${item.slug || "no-slug"})`;
  if (!ASCII_SLUG_RE.test(item.slug || "")) errors.push(`${label}: invalid slug`);
  if (ingSlugs.has(item.slug)) errors.push(`${label}: duplicate slug`);
  ingSlugs.add(item.slug);

  if (!item.commonName?.trim() || !item.inciOrChemicalName?.trim()) {
    errors.push(`${label}: missing commonName or inciOrChemicalName`);
  }
  if (!RISK_LEVELS.has(item.catRisk) || !RISK_LEVELS.has(item.dogRisk)) {
    errors.push(`${label}: invalid catRisk/dogRisk`);
  }
  if (!Array.isArray(item.casNumbers)) {
    errors.push(`${label}: casNumbers must be array`);
  } else {
    for (const cas of item.casNumbers) {
      if (!CAS_RE.test(cas)) errors.push(`${label}: invalid CAS "${cas}"`);
    }
  }
  if (!item.summary?.trim() || !item.whyItMatters?.trim()) {
    errors.push(`${label}: missing summary or whyItMatters`);
  }
}

for (const item of ingredients) {
  const isHazard = item.catRisk !== "safe" || item.dogRisk !== "safe";
  checkSources(item.slug, item.sources);
  if (item.sources?.length && !/^\d{4}-\d{2}-\d{2}$/.test(item.sourcesCheckedAt || "")) {
    errors.push(`${item.slug}: sourcesCheckedAt must be YYYY-MM-DD`);
  }
  if (isHazard && !item.sources?.length && !UNSOURCED_HAZARDS.has(item.slug)) {
    errors.push(`${item.slug}: hazard entry needs at least one source`);
  }
}

const brands = loadJson("src/data/brands.json");
const brandSlugs = new Set();
for (const [idx, b] of brands.entries()) {
  const label = `brands[${idx}] (${b.slug || "no-slug"})`;
  if (!ASCII_SLUG_RE.test(b.slug || "")) errors.push(`${label}: invalid slug`);
  if (brandSlugs.has(b.slug)) errors.push(`${label}: duplicate slug`);
  brandSlugs.add(b.slug);

  if (!b.name?.trim() || !b.productType?.trim()) {
    errors.push(`${label}: missing name or productType`);
  }
  if (!PRICE_TIERS.has(b.priceTier)) errors.push(`${label}: invalid priceTier`);
  if (!SAFETY_STATUSES.has(b.catStatus) || !SAFETY_STATUSES.has(b.dogStatus)) {
    errors.push(`${label}: invalid catStatus/dogStatus`);
  }
  checkSources(label, b.sources, PRODUCT_SOURCE_HOSTS);
  if (b.sources?.length && !/^\d{4}-\d{2}-\d{2}$/.test(b.sourcesCheckedAt || "")) {
    errors.push(`${label}: sourcesCheckedAt must be YYYY-MM-DD`);
  }
  if (!b.officialUrl?.startsWith("https://")) {
    errors.push(`${label}: officialUrl must start with https://`);
  }
  if (!/^\d{4}-\d{2}$/.test(b.lastVerifiedDate || "")) {
    errors.push(`${label}: lastVerifiedDate must be YYYY-MM`);
  }
}

const guides = loadJson("src/data/guides.json");
const guideSlugs = new Set();
for (const [idx, g] of guides.entries()) {
  const label = `guides[${idx}] (${g.slug || "no-slug"})`;
  if (!ASCII_SLUG_RE.test(g.slug || "")) errors.push(`${label}: invalid slug`);
  if (guideSlugs.has(g.slug)) errors.push(`${label}: duplicate slug`);
  guideSlugs.add(g.slug);
  if (!g.title?.trim() || !g.description?.trim()) {
    errors.push(`${label}: missing title/description`);
  }
  if (!Array.isArray(g.sections) || g.sections.length === 0) {
    errors.push(`${label}: must contain at least 1 section`);
  }
  checkSources(label, g.sources, PRODUCT_SOURCE_HOSTS);
  if (!g.sources?.length) errors.push(`${label}: guide needs at least one source`);
}

if (errors.length > 0) {
  console.error("PetCheck data validation FAILED:");
  for (const err of errors) console.error(" - " + err);
  process.exit(1);
}

console.log(
  `PetCheck validation PASSED: ${ingredients.length} ingredients, ${brands.length} brands, ${guides.length} guides.`
);
