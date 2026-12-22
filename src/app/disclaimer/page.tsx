import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AMAZON_ASSOCIATE_TAG } from "@/lib/affiliate";

export const metadata: Metadata = pageMetadata({
  title: "Veterinary & Affiliate Disclaimer",
  description:
    "Important veterinary emergency notice, formulation disclaimer, and affiliate disclosure for PetCheck by NeatChecks.",
  path: "/disclaimer/",
});

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="soft-card rounded-3xl p-6 sm:p-10 space-y-4 text-sm sm:text-base leading-relaxed text-ink-700">
        <h1 className="font-serif text-3xl font-bold text-ink-900">
          Veterinary &amp; Formulation Disclaimer
        </h1>
        <p>
          <strong>Not Veterinary Medical Advice:</strong> All ingredient classifications, brand
          notes, and guides on PetCheck are provided for general educational reference only. They do
          not substitute for diagnosis or treatment by a licensed veterinarian.
        </p>
        <p>
          <strong>Emergency Poisoning Notice:</strong> If you suspect your cat or dog has ingested,
          inhaled, or come into contact with a toxic substance (especially Minoxidil, Xylitol,
          Permethrin, Lilies, Antifreeze, or 5-Fluorouracil), stop reading and call your emergency
          veterinarian, <strong>ASPCA Animal Poison Control (888-426-4435)</strong>, or{" "}
          <strong>Pet Poison Helpline (855-764-7661)</strong> immediately.
        </p>
        <p>
          <strong>Formulas &amp; Scents Change:</strong> Brands frequently change formulations
          across scents, regions, and batches. An unlisted ingredient is not guaranteed safe—always
          verify the exact label on your bottle.
        </p>

        <div
          id="affiliate-disclosure"
          className="pt-4 border-t border-[#e8f2ec] space-y-2 scroll-mt-24"
        >
          <h2 className="font-serif text-xl font-bold text-ink-900">
            Affiliate &amp; Editorial Disclosure
          </h2>
          <p>
            {AMAZON_ASSOCIATE_TAG
              ? "PetCheck is free with no signup wall. Some outbound product links are affiliate links. As an Amazon Associate, NeatChecks earns from qualifying purchases at no additional cost to you."
              : "PetCheck is free with no signup wall. We do not currently earn a commission on outbound product links."}
          </p>
          <p>
            <strong>Editorial Independence:</strong> Affiliate links never influence our toxicity
            rules or species risk classifications.
          </p>
        </div>
      </div>
    </div>
  );
}
