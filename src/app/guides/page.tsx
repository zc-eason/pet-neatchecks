import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { GUIDES } from "@/lib/data";

export const metadata: Metadata = pageMetadata({
  title: "Cat & Dog Home Safety Guides (Essential Oils, Minoxidil, Xylitol & Cleaners)",
  description:
    "Practical, sourced guides to protecting cats and dogs from hidden toxins in cleaners, candles, skincare, and everyday foods.",
  path: "/guides/",
});

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-sage-700">
          Pet-Home Safety Guides
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
          Practical Guides for Safer Cat &amp; Dog Homes
        </h1>
        <p className="mt-3 text-sm sm:text-base text-ink-700 leading-relaxed">
          Learn the chemistry behind feline essential oil sensitivity, fatal bathroom topicals like
          Minoxidil, hidden Xylitol aliases, and fragrance-free cleaner switches.
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}/`}
            className="soft-card group flex flex-col justify-between rounded-2xl p-6 hover:border-sage-600 transition"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-ink-500">
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-2.5 py-0.5 font-semibold text-sage-800">
                  <BookOpen className="h-3 w-3" />
                  {guide.tag}
                </span>
                <span>{guide.readTimeMinutes} min read</span>
              </div>
              <h2 className="mt-3 font-serif text-xl font-bold text-ink-900 group-hover:text-sage-700 leading-snug">
                {guide.title}
              </h2>
              <p className="mt-2 text-sm text-ink-500 leading-relaxed">{guide.description}</p>
            </div>
            <p className="mt-5 text-xs font-semibold text-sage-700">Read Full Guide →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
