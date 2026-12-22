import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "PetCheck privacy policy: 100% local browser scanning with zero storage of pasted ingredient lists.",
  path: "/privacy/",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="soft-card rounded-3xl p-6 sm:p-10 space-y-4 text-sm sm:text-base leading-relaxed text-ink-700">
        <h1 className="font-serif text-3xl font-bold text-ink-900">Privacy Policy</h1>
        <p>
          <strong>Last Updated:</strong> December 2026
        </p>
        <p>
          <strong>Local Browser Processing:</strong> When you paste a product ingredient list into
          PetCheck, all parsing and matching runs entirely inside your browser. We do not transmit,
          store, or log your pasted labels or product names.
        </p>
        <p>
          <strong>Analytics, Advertising &amp; Third-Party Links:</strong> We use privacy-friendly
          aggregate web analytics (Cloudflare Web Analytics) to measure overall site traffic. We may
          also display third-party advertising (such as Google AdSense) and include affiliate links
          to retailers like Amazon or official brand websites. Third-party ad networks and retail
          partners may use cookies in accordance with their own privacy policies.
        </p>
        <p>
          <strong>Contact:</strong> To submit a product reformulation or ingredient update, email{" "}
          <a
            href="mailto:hello@neatchecks.com"
            className="font-semibold text-sage-700 underline"
          >
            hello@neatchecks.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}
