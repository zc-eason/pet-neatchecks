import type { PetBrandRecord } from "@/types";

export const AMAZON_ASSOCIATE_TAG = (
  process.env.NEXT_PUBLIC_AMAZON_TAG || ""
).trim();

const BRAND_AFFILIATE_URLS: Record<string, string> = {
  // One place for approved direct links (Chewy, Impact, Awin...), keyed by
  // brand slug. A URL here replaces the Amazon search link across the site:
  // "force-of-nature": "https://...",
};

const AMAZON_SEARCH_QUERIES: Record<string, string> = {
  "force-of-nature": "Force of Nature Hypochlorous Acid cleaner starter kit",
  "rescue-disinfectant": "Rescue Disinfectant ready to use veterinary pet safe",
  "branch-basics": "Branch Basics fragrance free concentrate cleaner",
  "seventh-generation-free-and-clear":
    "Seventh Generation Free and Clear unscented cleaner",
  "attitude-pet-safe": "ATTITUDE unscented pet safe cleaner spray",
  earthbath: "Earthbath fragrance free hypoallergenic cat dog shampoo",
  "burts-bees-for-pets": "Burts Bees for Cats hypoallergenic shampoo",
  cerave: "CeraVe fragrance free moisturizing cream",
};

export interface FeaturedPetPick {
  brandSlug: string;
  badge: string;
  highlight: string;
  preferAmazon: boolean;
}

export const FEATURED_PET_PICKS: FeaturedPetPick[] = [
  {
    brandSlug: "force-of-nature",
    badge: "Best Everyday Cleaner",
    highlight:
      "EPA-registered hypochlorous acid (HOCl)—zero quats, phenols, or essential oils.",
    preferAmazon: true,
  },
  {
    brandSlug: "rescue-disinfectant",
    badge: "Disinfectant Pick",
    highlight:
      "Accelerated Hydrogen Peroxide kills tough viruses and breaks down to water & oxygen.",
    preferAmazon: true,
  },
  {
    brandSlug: "seventh-generation-free-and-clear",
    badge: "Best Budget Unscented",
    highlight:
      "Widely available Free & Clear dish, laundry, and surface range with zero fragrance.",
    preferAmazon: true,
  },
  {
    brandSlug: "branch-basics",
    badge: "Zero-Fragrance Floors",
    highlight:
      "Plant-based concentrate sold without added fragrance or essential oils.",
    preferAmazon: false,
  },
];

export function buildAmazonSearchUrl(query: string): string {
  const params = new URLSearchParams({ k: query });
  if (AMAZON_ASSOCIATE_TAG) {
    params.set("tag", AMAZON_ASSOCIATE_TAG);
  }
  return `https://www.amazon.com/s?${params.toString()}`;
}

export function getBrandShopLink(
  brand: Pick<PetBrandRecord, "slug" | "name" | "officialUrl">,
  preferAmazon = true
): { url: string; label: string } {
  const direct = BRAND_AFFILIATE_URLS[brand.slug];
  if (direct) {
    return { url: direct, label: `Shop ${brand.name}` };
  }

  const amazonQuery = AMAZON_SEARCH_QUERIES[brand.slug];
  if (preferAmazon && amazonQuery) {
    return {
      url: buildAmazonSearchUrl(amazonQuery),
      label: "Check on Amazon",
    };
  }

  if (brand.officialUrl && !brand.officialUrl.includes("amazon.com")) {
    return { url: brand.officialUrl, label: "Official Site" };
  }

  return {
    url: buildAmazonSearchUrl(amazonQuery || `${brand.name} pet safe`),
    label: "Check on Amazon",
  };
}

export function getBrandAmazonUrl(
  brand: Pick<PetBrandRecord, "slug" | "name">
): string | null {
  const query = AMAZON_SEARCH_QUERIES[brand.slug];
  if (!query) return null;
  return buildAmazonSearchUrl(query);
}
