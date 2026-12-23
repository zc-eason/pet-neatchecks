import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AMAZON_ASSOCIATE_TAG, getAmazonProductUrl } from "@/lib/affiliate";

export interface AmazonProduct {
  name: string;
  note: string;
  url: string;
}

/** Direct links to products whose ingredient list we read, with the disclosure next to them. */
export function AmazonProductList({ products }: { products: AmazonProduct[] }) {
  return (
    <div className="mt-4 rounded-2xl border border-sage-200 bg-sage-50/70 p-4">
      <ul className="space-y-3">
        {products.map((p) => {
          const url = getAmazonProductUrl(p.url);
          if (!url) throw new Error(`Not an Amazon product page: ${p.url}`);
          return (
            <li key={p.url} className="flex flex-col gap-2 rounded-xl bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold text-ink-900">{p.name}</p>
                <p className="text-xs text-ink-700">{p.note}</p>
              </div>
              <a
                href={url}
                target="_blank"
                rel="sponsored noopener noreferrer"
                aria-label={`Check ${p.name} on Amazon`}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-sage-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-700"
              >
                Check on Amazon <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          );
        })}
      </ul>
      {AMAZON_ASSOCIATE_TAG && (
        <p className="mt-3 text-[11px] leading-relaxed text-ink-500">
          As an Amazon Associate we earn from qualifying purchases, at no extra cost to you. This never influences our
          toxicity ratings. <Link href="/disclaimer/#affiliate-disclosure" className="underline">Learn more</Link>.
        </p>
      )}
    </div>
  );
}
