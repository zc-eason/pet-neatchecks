import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import { PetIngredientChecker } from "@/components/PetIngredientChecker";
import { PetStatusBadge, RiskBadge } from "@/components/StatusBadges";
import { pageMetadata } from "@/lib/seo";
import { BRANDS, GUIDES, INGREDIENTS, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/data";

export const metadata: Metadata = pageMetadata({
  title: `${SITE_TAGLINE} | ${SITE_NAME}`,
  absoluteTitle: true,
  description:
    "Free instant cat & dog ingredient checker. Paste any skincare, household cleaner, candle, essential oil, or snack label to spot Minoxidil, Xylitol (Birch Sugar), Permethrin, Quats, Phenols, and toxic oils locally in your browser.",
  path: "/",
});

const HOME_FAQS = [
  {
    q: "Why don't human skincare checkers (like INCIDecoder or Yuka) protect my cat or dog?",
    a: "They rate risks to people. PetCheck looks for ingredients that can harm pets, such as minoxidil, tea tree oil, salicylic acid and zinc oxide.",
  },
  {
    q: "Does PetCheck catch hidden names like Birch Sugar for Xylitol?",
    a: "Yes. PetCheck flags Xylitol under Birch Sugar, Wood Sugar, E967, and Pentane-1,2,3,4,5-pentol, and recognizes botanical INCI aliases like Melaleuca Alternifolia (Tea Tree) and Methyl Salicylate (Wintergreen).",
  },
  {
    q: "Why does PetCheck separate Cats vs. Dogs?",
    a: "Their risks differ. Cats lack a liver enzyme that helps clear essential oils and phenols, and permethrin and lilies are especially dangerous to them. Xylitol and grapes are urgent hazards for dogs.",
  },
  {
    q: "Is my pasted ingredient list stored or uploaded?",
    a: "No. Everything runs 100% locally inside your web browser—no login, no tracking of your pasted labels, and instant results.",
  },
];

export default function HomePage() {
  const prioritySlugs = [
    "bath-and-body-works-candles",
    "mrs-meyers",
    "vicks-vaporub",
    "cerave",
    "pura-smart-diffuser",
    "rogaine-minoxidil",
    "lysol",
    "dr-bronners",
    "force-of-nature",
  ];
  const featuredBrands = prioritySlugs
    .map((slug) => BRANDS.find((b) => b.slug === slug))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));
  const topWatchlist = INGREDIENTS.filter(
    (i) => i.catRisk === "toxic" || i.dogRisk === "toxic"
  ).slice(0, 6);

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "PetCheck Cat & Dog Ingredient Safety Checker",
    url: SITE_URL,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "Free browser-based ingredient toxicity checker for cats and dogs. Scans household cleaners, candles, essential oils, human skincare/medications, and snacks for pet toxins.",
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-4 pt-10 pb-6 sm:px-6 sm:pt-14 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-sage-200 bg-sage-50 px-3.5 py-1 text-xs font-semibold text-sage-800">
          <Sparkles className="h-3.5 w-3.5" />
          Built for Cat &amp; Dog Homes · Species-Specific Toxicity Rules
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-ink-900 sm:text-5xl leading-[1.15]">
          Is That Cleaner, Skincare, or Snack Safe for Your Pet?
          <span className="block text-sage-700 mt-1">
            Free Cat &amp; Dog Ingredient Safety Checker
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-700 sm:text-lg">
          Paste any product label below to instantly detect <strong>Minoxidil</strong>, hidden{" "}
          <strong>Xylitol (Birch Sugar)</strong>, <strong>Permethrin</strong>,{" "}
          <strong>Quats &amp; Phenols</strong>, and <strong>cat-toxic essential oils</strong>, without
          mistaking Green Tea Extract for Tea Tree Oil. Items we do not know are shown as unknown, never as safe.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            100% Free &amp; No Login
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {INGREDIENTS.length} Ingredient Entries
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {BRANDS.length} Household &amp; Skincare Brand Notes
          </span>
        </div>
      </section>

      {/* Core Interactive Scanner */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <PetIngredientChecker />
      </div>

      {/* Popular High-Intent Checks Strip */}
      <section className="mx-auto max-w-5xl px-4 mt-8 sm:px-6" aria-label="Most checked pet safety lookups">
        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            href="/brands/bath-and-body-works-candles/"
            className="soft-card rounded-2xl p-4 hover:border-sage-600 transition"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
              Candle &amp; Plug-In Audit
            </p>
            <p className="mt-1 font-serif text-base font-bold text-ink-900">
              Bath &amp; Body Works Around Pets →
            </p>
            <p className="mt-1 text-xs text-ink-500">
              Wallflowers, 3-wick scents &amp; cat respiratory risks
            </p>
          </Link>
          <Link
            href="/brands/mrs-meyers/"
            className="soft-card rounded-2xl p-4 hover:border-sage-600 transition"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Cleaner Audit · 2026
            </p>
            <p className="mt-1 font-serif text-base font-bold text-ink-900">
              Is Mrs. Meyer&apos;s Safe for Cats &amp; Dogs? →
            </p>
            <p className="mt-1 text-xs text-ink-500">
              Essential oil scents to avoid vs. safer alternatives
            </p>
          </Link>
          <Link
            href="/ingredients/salicylic-acid/"
            className="soft-card rounded-2xl p-4 hover:border-sage-600 transition"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-sage-700">
              Skincare Toxin Check
            </p>
            <p className="mt-1 font-serif text-base font-bold text-ink-900">
              Salicylic Acid &amp; Skincare Around Cats →
            </p>
            <p className="mt-1 text-xs text-ink-500">
              Why cats can&apos;t process salicylates from licking skin
            </p>
          </Link>
        </div>
      </section>

      {/* Top Watchlist */}
      <section className="mx-auto max-w-6xl px-4 mt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sage-700">
              High-Risk Household Toxins
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink-900 sm:text-3xl">
              6 Hidden Ingredients Every Cat &amp; Dog Owner Should Catch
            </h2>
          </div>
          <Link
            href="/ingredients/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:underline"
          >
            Browse All {INGREDIENTS.length} Ingredients <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topWatchlist.map((item) => (
            <Link
              key={item.slug}
              href={`/ingredients/${item.slug}/`}
              className="soft-card group rounded-2xl p-5 hover:border-sage-600 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
                  <ShieldAlert className="h-4 w-4" />
                  {item.category}
                </span>
              </div>
              <h3 className="mt-2 font-serif text-lg font-bold text-ink-900 group-hover:text-sage-700">
                {item.commonName}
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <RiskBadge level={item.catRisk} prefix="Cats" />
                <RiskBadge level={item.dogRisk} prefix="Dogs" />
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-700">{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Brand Audits */}
      <section className="mx-auto max-w-6xl px-4 mt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sage-700">
              Everyday Brand Safety Audits
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink-900 sm:text-3xl">
              Are Popular Cleaners, Candles &amp; Skincare Safe Around Pets?
            </h2>
          </div>
          <Link
            href="/brands/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:underline"
          >
            View All {BRANDS.length} Brands <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredBrands.map((brand) => (
            <Link
              key={brand.slug}
              href={`/brands/${brand.slug}/`}
              className="soft-card group rounded-2xl p-5 hover:border-sage-600 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-lg font-bold text-ink-900 group-hover:text-sage-700">
                  {brand.name}
                </h3>
                <span className="text-[11px] text-ink-500">{brand.productType}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <PetStatusBadge status={brand.catStatus} speciesLabel="Cats" />
                <PetStatusBadge status={brand.dogStatus} speciesLabel="Dogs" />
              </div>
              <p className="mt-3 text-sm text-ink-700 leading-relaxed">{brand.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Guides */}
      <section className="mx-auto max-w-6xl px-4 mt-16 sm:px-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sage-700">
            Essential Pet-Home Guides
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-ink-900 sm:text-3xl">
            Deep Dives on Hidden Cat &amp; Dog Hazards
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}/`}
              className="soft-card group flex flex-col justify-between rounded-2xl p-6 hover:border-sage-600 transition"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-2.5 py-0.5 text-[11px] font-semibold text-sage-800">
                  <BookOpen className="h-3 w-3" />
                  {guide.tag}
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold text-ink-900 group-hover:text-sage-700 leading-snug">
                  {guide.title}
                </h3>
                <p className="mt-2 text-sm text-ink-500 leading-relaxed">{guide.description}</p>
              </div>
              <p className="mt-4 text-xs font-semibold text-sage-700">
                Read Guide ({guide.readTimeMinutes} min) →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 mt-16 sm:px-6">
        <h2 className="font-serif text-2xl font-bold text-ink-900 text-center sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 space-y-3">
          {HOME_FAQS.map((item) => (
            <details
              key={item.q}
              className="soft-card group rounded-2xl p-5 open:border-sage-200"
            >
              <summary className="cursor-pointer list-none font-semibold text-ink-900 flex items-center justify-between gap-4">
                <span>{item.q}</span>
                <span className="text-sage-700 text-lg leading-none group-open:rotate-45 transition">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
