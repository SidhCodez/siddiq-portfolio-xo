import linksData from "../../content/links.json";

export interface CuratedLink {
  id: string;
  url: string;
  title: string;
  description: string;
  /** Short search term so typing it jumps straight to the resource. */
  keyword: string;
  /** Optional custom icon; falls back to the site favicon, then the title initial. */
  iconUrl?: string;
  order: number;
}

export interface LinkCollection {
  id: string;
  title: string;
  description: string;
  order: number;
  /** ISO date — the catalogue lists newest collections first. */
  createdAt: string;
  links: CuratedLink[];
}

export interface LinkSearchResult {
  link: CuratedLink;
  collection: LinkCollection;
}

/**
 * Content lives in content/links.json so the hidden admin panel can publish
 * through Git. Importing the JSON keeps the public pages fully static.
 */
export const LINK_COLLECTIONS: LinkCollection[] = linksData as LinkCollection[];

/** Newest collections first, then the explicit `order` field as tie-break. */
export function getSortedCollections(
  collections: LinkCollection[] = LINK_COLLECTIONS
): LinkCollection[] {
  return [...collections].sort(
    (a, b) =>
      b.createdAt.localeCompare(a.createdAt) || a.order - b.order
  );
}

export function getLinkCount(
  collections: LinkCollection[] = LINK_COLLECTIONS
): number {
  return collections.reduce(
    (total, collection) => total + collection.links.length,
    0
  );
}

/**
 * Matches a query against link keywords, titles and descriptions, plus the
 * collection's own title/description. A collection-name hit returns all of its
 * links so the user can jump straight in.
 */
export function searchLinks(
  query: string,
  collections: LinkCollection[] = getSortedCollections()
): LinkSearchResult[] {
  const search = query.trim().toLowerCase();
  if (!search) return [];

  return collections.flatMap((collection) => {
    const collectionMatches = `${collection.title} ${collection.description}`
      .toLowerCase()
      .includes(search);

    return collection.links
      .filter(
        (link) =>
          collectionMatches ||
          `${link.keyword} ${link.title} ${link.description}`
            .toLowerCase()
            .includes(search)
      )
      .map((link) => ({ link, collection }));
  });
}
