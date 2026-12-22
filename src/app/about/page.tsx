import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = pageMetadata({
  title: "About PetCheck & Toxicology Methodology",
  description:
    "How PetCheck scans household cleaner, candle, skincare, and food labels for cat and dog toxins without false alarms.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="soft-card rounded-3xl p-6 sm:p-10 space-y-5">
        <h1 className="font-serif text-3xl font-bold text-ink-900">
          About PetCheck &amp; Our Methodology
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-ink-700">
          PetCheck was created because popular cosmetic scanners like INCIDecoder, Yuka, and CosDNA
          only check for human skin irritation—never pet toxicology—while veterinary poison
          databases require looking up ingredients one by one. PetCheck bridges that gap by letting
          cat and dog owners paste an entire product label at once.
        </p>

        <h2 className="font-serif text-xl font-bold text-ink-900 pt-2">
          How Our Scanner Avoids False Alarms
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-ink-700">
          <li>
            <strong>Species-Specific Rules:</strong> Separates cat-critical toxins (Minoxidil,
            Permethrin, Essential Oils, Quats, True Lilies, Propylene Glycol) from dog-critical
            hazards (Xylitol/Birch Sugar, Grapes/Tartaric Acid, Zinc Oxide).
          </li>
          <li>
            <strong>Disambiguation Guardrails:</strong> Prevents confusing{" "}
            <em>Green Tea Extract (Camellia Sinensis)</em> with toxic <em>Tea Tree Oil</em>,{" "}
            <em>Water Lily</em> with deadly <em>True Lily (Lilium)</em>, or antioxidant{" "}
            <em>Polyphenols/Tocopherol</em> with corrosive disinfectant <em>Phenols</em>.
          </li>
          <li>
            <strong>100% Client-Side Privacy:</strong> All parsing runs locally in your browser.
          </li>
        </ul>

        <h2 className="font-serif text-xl font-bold text-ink-900 pt-2">
          What a Result Does and Does Not Mean
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-ink-700">
          <li>
            <strong>Green:</strong> every item on the label is in our database and rated low
            concern for the species you chose.
          </li>
          <li>
            <strong>Not enough data:</strong> at least one item is not in our database. It may be
            harmless or harmful; we do not guess.
          </li>
          <li>
            <strong>Sources:</strong> ingredient pages link the veterinary or government pages they
            rely on. Pages without a matched source are marked Not Verified. PetCheck has not been
            reviewed by a veterinarian.
          </li>
        </ul>

        <div className="pt-4">
          <Link
            href="/#scanner"
            className="inline-flex rounded-full bg-sage-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sage-700"
          >
            Try the Pet Safety Scanner →
          </Link>
        </div>
      </div>
    </div>
  );
}
