import type { Metadata } from "next";
import { SourcesBlock } from "@/components/SourcesBlock";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, ArrowLeft, ExternalLink, Sparkles } from "lucide-react";
import { BRANDS, getBrandBySlug } from "@/lib/data";
import { PetStatusBadge } from "@/components/StatusBadges";
import { PetAudienceView } from "@/components/PetAudienceView";
import { SaferAlternativesBox } from "@/components/SaferAlternativesBox";
import { getBrandAmazonUrl, getBrandShopLink } from "@/lib/affiliate";
import { getNeighbors } from "@/lib/related";

export function generateStaticParams() {
  return BRANDS.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) return {};

  const verdictLabel =
    brand.catStatus === "avoid" && brand.dogStatus === "avoid"
      ? "Avoid for Cats & Dogs"
      : brand.catStatus === "avoid"
        ? "Avoid for Cats · Caution for Dogs"
        : brand.catStatus === "safe" && brand.dogStatus === "safe"
          ? "Yes — Pet-Safe Verdict"
          : brand.catStatus === "varies" || brand.dogStatus === "varies"
            ? "Safe vs. Avoid Formulas"
            : "Use Caution — Check Scents";

  return pageMetadata({
    title: `Is ${brand.name} Safe for Cats & Dogs? ${verdictLabel} (2026)`,
    description: `${brand.summary} See what to watch for, cat & dog safety verdict, and fragrance-free alternatives.`,
    path: `/brands/${brand.slug}/`,
  });
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) notFound();

  const shopLink = getBrandShopLink(brand, false);
  const amazonUrl = getBrandAmazonUrl(brand);
  const moreBrands = getNeighbors(BRANDS, brand.slug, (other) => other.productType);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Is ${brand.name} safe for cats?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Cat safety status: ${brand.catStatus}. ${brand.summary} ${brand.safetyNotes}`,
        },
      },
      {
        "@type": "Question",
        name: `Is ${brand.name} safe for dogs?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Dog safety status: ${brand.dogStatus}. Always scan the exact bottle or scent label in PetCheck because individual scents and SKUs vary.`,
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <Link
        href="/brands/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-sage-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Brand Directory
      </Link>

      <article className="mt-5 soft-card rounded-3xl p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
          <span>Category: {brand.productType}</span>
          <span>·</span>
          <span>Price Tier: {brand.priceTier}</span>
          <span>·</span>
          <span>Last Reviewed: {brand.lastVerifiedDate}</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Is {brand.name} Safe for Cats &amp; Dogs?
        </h1>

        <div className="mt-4 flex flex-wrap gap-2">
          <PetStatusBadge status={brand.catStatus} speciesLabel="Cats" />
          <PetStatusBadge status={brand.dogStatus} speciesLabel="Dogs" />
        </div>

        <p className="mt-5 text-base leading-relaxed text-ink-700">{brand.summary}</p>

        <PetAudienceView
          subjectName={brand.name}
          catLevel={brand.catStatus}
          dogLevel={brand.dogStatus}
          showShopJump={true}
        />

        <div className="mt-6 rounded-2xl border border-[#e1ede6] bg-[#f7faf8] p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink-900">
            Ingredient &amp; Pet Safety Breakdown
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">{brand.safetyNotes}</p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
              <AlertCircle className="h-4 w-4" />
              Scents / Products to Watch Out For
            </h2>
            <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-sm text-ink-700">
              {brand.watchOutProducts.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#e1ede6] bg-white p-5">
            <h2 className="text-sm font-bold text-ink-900">
              Safer Lines / Practical Notes
            </h2>
            <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-sm text-ink-700">
              {brand.saferLinesChecked.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>

        <SourcesBlock sources={brand.sources} checkedAt={brand.sourcesCheckedAt} unverifiedNote="These brand notes are our own reading of published product information. We have not matched them to a veterinary source or confirmed the current formula, so scan the ingredient list on your bottle." />

        {/* Scanner CTA */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sage-200 bg-sage-50/70 p-5">
          <div>
            <p className="font-bold text-sm text-ink-900">
              Have a specific {brand.name} bottle or scent at home?
            </p>
            <p className="mt-0.5 text-xs text-ink-700">
              Formulas vary drastically between unscented and essential-oil versions. Paste the
              exact ingredient list for an instant cat &amp; dog check.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/#scanner"
              className="inline-flex items-center gap-1.5 rounded-full bg-sage-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-700 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Scan Exact Label
            </Link>
            <a
              href={shopLink.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[#cfe2d7] bg-white px-4 py-2 text-xs font-semibold text-ink-700 hover:border-sage-600"
            >
              {shopLink.label} <ExternalLink className="h-3.5 w-3.5" />
            </a>
            {amazonUrl && !shopLink.url.includes("amazon.com") && (
              <a
                href={amazonUrl}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#cfe2d7] bg-white px-4 py-2 text-xs font-semibold text-ink-700 hover:border-sage-600"
              >
                Check on Amazon <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <p className="mt-6 text-xs text-ink-500">
          Disclaimer: Formulations vary by scent, region, and batch. Educational reference only—if
          your pet ingested or contacted a hazardous product, contact your vet or ASPCA Poison
          Control immediately.{" "}
          <a
            href={`mailto:hello@neatchecks.com?subject=${encodeURIComponent(
              `PetCheck update for ${brand.name}`
            )}`}
            className="font-semibold text-sage-700 hover:underline"
          >
            Report a formula change →
          </a>
        </p>
      </article>

      <section id="safer-alternatives" className="mt-10 scroll-mt-20">
        <SaferAlternativesBox
          eyebrow={
            brand.isRecommendedAlternative
              ? "Compare Similar Pet-Safe Brands"
              : "Switch to a Safer Household Formula"
          }
          heading={
            brand.isRecommendedAlternative
              ? `More Pet-Safe Brands Like ${brand.name}`
              : `Fragrance-Free Alternatives to ${brand.name}`
          }
          excludeSlug={brand.slug}
          maxItems={3}
        />
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-xl font-bold text-ink-900">More Product Checks</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {moreBrands.map((other) => (
            <Link
              key={other.slug}
              href={`/brands/${other.slug}/`}
              className="soft-card rounded-2xl p-4 hover:border-sage-600 transition"
            >
              <span className="font-bold text-sm text-ink-900">{other.name}</span>
              <p className="mt-1 text-xs text-ink-500 line-clamp-2">{other.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
