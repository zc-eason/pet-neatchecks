// RSS feed that Pinterest reads to publish Pins by itself. Each Pin appears
// once its publishAt time has passed, so no rebuild is needed.
import pins from "../src/data/pins.json";

const SITE = "https://pet.neatchecks.com";
const escapeXml = (text) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function buildFeed(allPins, now) {
  const items = allPins
    .filter((pin) => new Date(pin.publishAt) <= now)
    .sort((a, b) => new Date(b.publishAt) - new Date(a.publishAt))
    .map(
      (pin) => `    <item>
      <title>${escapeXml(pin.title)}</title>
      <link>${SITE}${pin.path}</link>
      <description>${escapeXml(pin.description)}</description>
      <enclosure url="${SITE}/pins/${pin.slug}.png" length="${pin.bytes}" type="image/png"/>
      <guid isPermaLink="false">petcheck-pin-${pin.slug}</guid>
      <pubDate>${new Date(pin.publishAt).toUTCString()}</pubDate>
    </item>`
    );
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>PetCheck</title>
    <link>${SITE}/</link>
    <description>Ingredients that can harm cats and dogs, with veterinary sources.</description>
    <language>en-us</language>
${items.join("\n")}
  </channel>
</rss>
`;
}

export function onRequestGet() {
  return new Response(buildFeed(pins, new Date()), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=900",
    },
  });
}
