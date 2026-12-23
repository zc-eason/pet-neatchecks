/**
 * The two entries before and the two after this one, with the list sorted by
 * group and joined end to end. Every entry is linked from exactly as many
 * pages as it links to, so none is reachable only from its directory page.
 */
export function getNeighbors<T extends { slug: string }>(
  items: T[],
  slug: string,
  groupOf: (item: T) => string,
  reach = 2
): T[] {
  const groups = [...new Set(items.map(groupOf))];
  const ordered = groups.flatMap((group) => items.filter((item) => groupOf(item) === group));
  const at = ordered.findIndex((item) => item.slug === slug);
  if (at === -1) return [];
  const picks = new Map<string, T>();
  for (let step = 1; step <= reach; step++) {
    for (const offset of [step, -step]) {
      const item = ordered[(at + offset + ordered.length * reach) % ordered.length];
      if (item.slug !== slug) picks.set(item.slug, item);
    }
  }
  return [...picks.values()];
}
