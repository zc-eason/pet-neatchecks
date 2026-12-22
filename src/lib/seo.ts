import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/data";

/** Title, description, self-canonical and share card for one page. */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  absoluteTitle?: boolean;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const image = {
    url: `${SITE_URL}/og.png`,
    width: 1200,
    height: 630,
    alt: `${SITE_NAME}: cat and dog ingredient checker`,
  };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: { type, siteName: SITE_NAME, title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
