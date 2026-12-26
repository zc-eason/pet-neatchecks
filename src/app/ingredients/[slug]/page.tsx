import type { Metadata } from "next";
import { SourcesBlock } from "@/components/SourcesBlock";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { PetIngredientRecord } from "@/types";
import { INGREDIENTS, getIngredientBySlug } from "@/lib/data";
import { getNeighbors } from "@/lib/related";
import { RiskBadge } from "@/components/StatusBadges";
import { PetAudienceView } from "@/components/PetAudienceView";
import { EmergencyNotice } from "@/components/EmergencyNotice";
import { SaferAlternativesBox } from "@/components/SaferAlternativesBox";

// The picks are cleaners, so only show them where a cleaner is a real swap.
const SHOW_CLEANERS_FOR = new Set<PetIngredientRecord["category"]>([
  "Cleaner / Disinfectant",
  "Essential Oil / Terpene",
]);

export function generateStaticParams() {
  return INGREDIENTS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getIngredientBySlug(slug);
  if (!item) return {};

  const riskLabel = (level: string) =>
    level === "toxic" ? "Toxic" : level === "caution" ? "Caution" : "Safe";
  const verdict =
    item.catRisk === item.dogRisk
      ? `${riskLabel(item.catRisk)} for Cats & Dogs`
      : `Cats: ${riskLabel(item.catRisk)} · Dogs: ${riskLabel(item.dogRisk)}`;

  return pageMetadata({
    title: `Is ${item.commonName} Safe for Cats & Dogs? ${verdict}`,
    description: `${item.summary} Cat risk: ${item.catRisk}. Dog risk: ${item.dogRisk}. Check hidden label names and safer alternatives.`,
    path: `/ingredients/${item.slug}/`,
  });
}

export default async function IngredientDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getIngredientBySlug(slug);
  if (!item) notFound();

  const related = getNeighbors(INGREDIENTS, item.slug, (other) => other.category);

  const faqJsonLd =
    item.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: item.faq.map((entry) => ({
            "@type": "Question",
            name: entry.q,
            acceptedAnswer: { "@type": "Answer", text: entry.a },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <Link
        href="/ingredients/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-sage-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Pet Toxin Dictionary
      </Link>

      <article className="mt-5 soft-card rounded-3xl p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <RiskBadge level={item.catRisk} prefix="Cats" />
          <RiskBadge level={item.dogRisk} prefix="Dogs" />
          <span className="rounded-full bg-[#f7faf8] border border-[#e1ede6] px-2.5 py-0.5 text-xs font-semibold text-ink-700">
            {item.category}
          </span>
          {item.casNumbers.length > 0 && (
            <span className="font-mono text-xs text-ink-500">
              CAS: {item.casNumbers.join(", ")}
            </span>
          )}
        </div>

        <h1 className="mt-3 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Is {item.commonName} Safe for Cats &amp; Dogs?
        </h1>
        <p className="mt-1 text-sm font-medium text-ink-500">
          INCI / Chemical Name: {item.inciOrChemicalName}
        </p>

        <p className="mt-5 text-base leading-relaxed text-ink-900 font-medium">
          {item.summary}
        </p>

        <PetAudienceView
          subjectName={item.commonName}
          catLevel={item.catRisk}
          dogLevel={item.dogRisk}
          showShopJump={SHOW_CLEANERS_FOR.has(item.category)}
        />

        {(item.catRisk === "toxic" || item.dogRisk === "toxic") && (
          <div className="mt-5">
            <EmergencyNotice />
          </div>
        )}

        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-[#e1ede6] bg-[#f7faf8] p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-900">
              Why It Matters
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">{item.whyItMatters}</p>
          </div>

          <div className="rounded-2xl border border-[#e1ede6] bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-900">
              Common Household Exposure Routes
            </h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-ink-700 space-y-1">
              {item.exposureRoutes.map((route) => (
                <li key={route}>{route}</li>
              ))}
            </ul>
          </div>

          {item.aliases.length > 0 && (
            <div className="rounded-2xl border border-[#e1ede6] bg-white p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink-900">
                Hidden Names &amp; Aliases on Labels
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {item.aliases.map((alias) => (
                  <span
                    key={alias}
                    className="rounded-lg bg-[#f7faf8] border border-[#e1ede6] px-2.5 py-1 text-xs font-mono text-ink-700"
                  >
                    {alias}
                  </span>
                ))}
              </div>
            </div>
          )}

          {item.saferAlternatives.length > 0 && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-900">
                Safer Pet-Home Alternatives
              </h2>
              <ul className="mt-2 list-disc pl-5 text-sm text-emerald-900 space-y-1">
                {item.saferAlternatives.map((alt) => (
                  <li key={alt}>{alt}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <SourcesBlock sources={item.sources} checkedAt={item.sourcesCheckedAt} />

        {item.faq.length > 0 && (
          <div className="mt-8 border-t border-[#e8f2ec] pt-6">
            <h2 className="font-serif text-xl font-bold text-ink-900">Common Questions</h2>
            <div className="mt-4 space-y-4">
              {item.faq.map((entry) => (
                <div key={entry.q}>
                  <h3 className="font-semibold text-sm text-ink-900">{entry.q}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">{entry.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sage-200 bg-sage-50/70 p-5">
          <div>
            <p className="font-bold text-sm text-ink-900">
              Check if your product contains {item.commonName}
            </p>
            <p className="text-xs text-ink-700 mt-0.5">
              Paste your full ingredient list into our free browser-based scanner.
            </p>
          </div>
          <Link
            href="/#scanner"
            className="inline-flex items-center gap-1.5 rounded-full bg-sage-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Open Pet Scanner
          </Link>
        </div>
      </article>

      {SHOW_CLEANERS_FOR.has(item.category) && (
        <section id="safer-alternatives" className="mt-10 scroll-mt-20">
          <SaferAlternativesBox
            eyebrow={`Avoiding ${item.commonName}?`}
            heading="Fragrance-Free Household Picks"
            subtitle={`Replacing products containing ${item.commonName}? Compare these options sold without added fragrance.`}
            maxItems={3}
          />
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-xl font-bold text-ink-900">
            Related Ingredients
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/ingredients/${rel.slug}/`}
                className="soft-card rounded-2xl p-4 hover:border-sage-600 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-ink-900">{rel.commonName}</span>
                  <div className="flex gap-1">
                    <RiskBadge level={rel.catRisk} prefix="Cat" />
                    <RiskBadge level={rel.dogRisk} prefix="Dog" />
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-ink-500 line-clamp-2">{rel.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
