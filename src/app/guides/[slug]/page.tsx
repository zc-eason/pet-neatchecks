import type { Metadata } from "next";
import { AmazonProductList } from "@/components/AmazonProductList";
import { EmergencyNotice } from "@/components/EmergencyNotice";
import { PoisonTimeline } from "@/components/PoisonTimeline";
import { SourcesBlock } from "@/components/SourcesBlock";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { GUIDES, getGuideBySlug } from "@/lib/data";
import { SaferAlternativesBox } from "@/components/SaferAlternativesBox";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};

  return pageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}/`,
    type: "article",
  });
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    author: { "@type": "Organization", name: "PetCheck Editorial" },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <Link
        href="/guides/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-sage-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Safety Guides
      </Link>

      <article className="mt-5 soft-card rounded-3xl p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
          <span className="rounded-full bg-sage-50 px-2.5 py-0.5 font-semibold text-sage-800">
            {guide.tag}
          </span>
          <span>Updated {guide.updatedAt}</span>
          <span>·</span>
          <span>{guide.readTimeMinutes} min read</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-bold text-ink-900 sm:text-4xl leading-tight">
          {guide.title}
        </h1>
        <p className="mt-3 text-base text-ink-700 leading-relaxed">{guide.description}</p>

        {guide.emergency && (
          <div className="mt-6">
            <EmergencyNotice />
          </div>
        )}

        <div className="mt-8 space-y-8 border-t border-[#e8f2ec] pt-7">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-xl font-bold text-ink-900">{section.heading}</h2>
              <div className="mt-3 space-y-3">
                {section.paragraphs.map((p) => (
                  <p key={p} className="text-sm sm:text-base leading-relaxed text-ink-700">
                    {p}
                  </p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 list-disc pl-5 space-y-2 text-sm sm:text-base text-ink-700">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {section.timeline && <PoisonTimeline rows={section.timeline} />}
              {section.shop && <AmazonProductList products={section.shop} />}
              {section.links && (
                <ul className="mt-3 space-y-2 text-sm sm:text-base">
                  {section.links.map((l) => (
                    <li key={l.path}>
                      <Link href={l.path} className="font-semibold text-sage-700 underline underline-offset-2">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {section.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={section.image.src}
                  alt={section.image.alt}
                  width={1000}
                  height={1500}
                  loading="lazy"
                  className="mx-auto mt-4 w-full max-w-sm rounded-2xl border border-sage-200"
                />
              )}
            </section>
          ))}
        </div>

        <SourcesBlock sources={guide.sources} checkedAt={guide.updatedAt} />

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sage-200 bg-sage-50/70 p-5">
          <div>
            <p className="font-bold text-sm text-ink-900">Want to audit a bottle in your home?</p>
            <p className="text-xs text-ink-700 mt-0.5">
              Paste any label into PetCheck for an instant cat &amp; dog safety report.
            </p>
          </div>
          <Link
            href="/#scanner"
            className="inline-flex items-center gap-1.5 rounded-full bg-sage-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Launch Pet Scanner
          </Link>
        </div>
      </article>

      {!guide.hidePicks && (
        <section className="mt-10">
          <SaferAlternativesBox
            eyebrow="Editor Picks"
            heading="Fragrance-Free Household Cleaning Options"
            maxItems={4}
          />
        </section>
      )}
    </div>
  );
}
