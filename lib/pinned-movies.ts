/** Movie pinned as hero #1 with the special "PHIM MỚI • ĐÃ GHIM" design. */
export const PINNED_HERO_SLUG = "biet-doi-sieu-anh-hung-5-ngay-tan-the";

/** Hero ordering priority: pinned movie first, then the previous headliner. */
export const HERO_PRIORITY_SLUGS = [PINNED_HERO_SLUG, "nguoi-nhen-khoi-dau-moi"];

export function isPinnedHero(slug?: string | null): boolean {
  return slug === PINNED_HERO_SLUG;
}

/** Returns a new list with priority slugs moved to the front (in priority order). */
export function orderHeroMovies<T extends { slug?: string }>(movies: T[]): T[] {
  const rest = [...movies];
  const head: T[] = [];
  for (const slug of HERO_PRIORITY_SLUGS) {
    const idx = rest.findIndex((m) => m?.slug === slug);
    if (idx >= 0) head.push(rest.splice(idx, 1)[0]);
  }
  return [...head, ...rest];
}
