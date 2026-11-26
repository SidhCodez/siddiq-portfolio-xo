export interface CuratedLink {
  id: string;
  url: string;
  title: string;
  description: string;
  /** Short search term so typing it jumps straight to the resource. */
  keyword: string;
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
 * Hand-picked links, grouped into collections.
 *
 * Static content on purpose: the rest of the site ships as static pages and
 * there is no admin/CMS layer to write to yet.
 */
export const LINK_COLLECTIONS: LinkCollection[] = [
  {
    id: "craft",
    title: "Craft & code",
    description:
      "Talks about software as a creative medium — the part that has nothing to do with frameworks.",
    order: 1,
    createdAt: "2026-11-20",
    links: [
      {
        id: "art-of-code",
        url: "https://www.youtube.com/watch?v=6avJHaC3C2U",
        title: "The Art of Code",
        description:
          "A tour of code as an expressive craft, from esolangs to Conway's Game of Life.",
        keyword: "dylan beattie",
        order: 1,
      },
      {
        id: "rethinking-reactivity",
        url: "https://www.youtube.com/watch?v=AdNJ3fydeao",
        title: "Rethinking Reactivity",
        description:
          "Why granular reactivity changes the mental model of a UI framework.",
        keyword: "rich harris",
        order: 2,
      },
      {
        id: "in-the-loop",
        url: "https://www.youtube.com/watch?v=cCOL7MC4Pl0",
        title: "In the Loop",
        description:
          "The event loop, task queues and rendering, explained with live demos.",
        keyword: "event loop",
        order: 3,
      },
      {
        id: "cost-of-javascript",
        url: "https://www.youtube.com/watch?v=63I-mEuSvGA",
        title: "The Cost of JavaScript",
        description:
          "What bytes actually cost once parse, compile and execution are counted.",
        keyword: "performance",
        order: 4,
      },
    ],
  },
  {
    id: "ideas-systems",
    title: "Ideas & systems",
    description:
      "Lectures that reframe how you think about tools, interfaces and the work itself.",
    order: 2,
    createdAt: "2026-11-12",
    links: [
      {
        id: "inventing-on-principle",
        url: "https://www.youtube.com/watch?v=PUv66718DII",
        title: "Inventing on Principle",
        description:
          "Why creators need immediate, visible feedback — and what tools should do about it.",
        keyword: "bret victor",
        order: 1,
      },
      {
        id: "how-to-speak",
        url: "https://www.youtube.com/watch?v=Unzc731iCUY",
        title: "How to Speak",
        description:
          "The classic MIT lecture on presenting ideas so people actually remember them.",
        keyword: "presenting",
        order: 2,
      },
      {
        id: "stop-writing-dead-programs",
        url: "https://www.youtube.com/watch?v=8Ab3ArE8W3s",
        title: "Stop Writing Dead Programs",
        description: "A case for live, inspectable programming environments.",
        keyword: "live coding",
        order: 3,
      },
      {
        id: "the-mess-were-in",
        url: "https://www.youtube.com/watch?v=lKXe3HUG2l4",
        title: "The Mess We're In",
        description:
          "A candid history of how our computing stack got so complicated.",
        keyword: "joe armstrong",
        order: 4,
      },
    ],
  },
  {
    id: "docs",
    title: "Docs & references",
    description:
      "The documentation I keep returning to — the files that stay pinned in the browser.",
    order: 3,
    createdAt: "2026-11-04",
    links: [
      {
        id: "nextjs-docs",
        url: "https://nextjs.org/docs",
        title: "Next.js Documentation",
        description:
          "App Router, server components, caching and deployment reference.",
        keyword: "nextjs",
        order: 1,
      },
      {
        id: "react-reference",
        url: "https://react.dev/reference/react",
        title: "React Reference",
        description: "Canonical API docs, hooks and the rules of React.",
        keyword: "react",
        order: 2,
      },
      {
        id: "mdn",
        url: "https://developer.mozilla.org",
        title: "MDN Web Docs",
        description:
          "The baseline for HTML, CSS, JavaScript and platform APIs.",
        keyword: "web platform",
        order: 3,
      },
      {
        id: "web-vitals",
        url: "https://web.dev/vitals/",
        title: "Web Vitals",
        description:
          "How LCP, INP and CLS are measured, and what counts as good.",
        keyword: "core web vitals",
        order: 4,
      },
    ],
  },
  {
    id: "motion-tools",
    title: "Motion & interface tools",
    description:
      "Libraries and primitives for interfaces that move without dropping frames.",
    order: 4,
    createdAt: "2026-10-27",
    links: [
      {
        id: "motion",
        url: "https://motion.dev",
        title: "Motion",
        description: "The animation library formerly known as Framer Motion.",
        keyword: "animation",
        order: 1,
      },
      {
        id: "phosphor-icons",
        url: "https://phosphoricons.com",
        title: "Phosphor Icons",
        description:
          "The icon family used across this site, in six weights.",
        keyword: "icons",
        order: 2,
      },
      {
        id: "tailwind",
        url: "https://tailwindcss.com/docs",
        title: "Tailwind CSS",
        description:
          "Utility-first CSS reference — spacing, typography and variants.",
        keyword: "tailwind",
        order: 3,
      },
      {
        id: "view-transitions",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API",
        title: "View Transitions API",
        description:
          "Native cross-document and same-document transition primitives.",
        keyword: "transitions",
        order: 4,
      },
    ],
  },
  {
    id: "security",
    title: "Security & web3",
    description:
      "Reading material for interfaces that have to be trustworthy, not just pretty.",
    order: 5,
    createdAt: "2026-10-19",
    links: [
      {
        id: "owasp",
        url: "https://owasp.org/www-project-top-ten/",
        title: "OWASP Top Ten",
        description:
          "The baseline risk model for anything that touches user data.",
        keyword: "owasp",
        order: 1,
      },
      {
        id: "viem",
        url: "https://viem.sh",
        title: "Viem",
        description:
          "Type-safe Ethereum primitives — clients, contracts and simulation.",
        keyword: "ethereum",
        order: 2,
      },
      {
        id: "ethereum-docs",
        url: "https://ethereum.org/en/developers/docs/",
        title: "Ethereum Developer Docs",
        description:
          "EVM, accounts, transactions and smart contract fundamentals.",
        keyword: "web3",
        order: 3,
      },
    ],
  },
  {
    id: "archives",
    title: "Archives & inspiration",
    description:
      "Catalogues and indexes to browse when the work needs a wider frame of reference.",
    order: 6,
    createdAt: "2026-10-11",
    links: [
      {
        id: "sansser",
        url: "https://sansser.com/link",
        title: "Sansser Catalogue",
        description:
          "The reference for this page: free AI tools tested and grouped into collections.",
        keyword: "sansser",
        order: 1,
      },
      {
        id: "godly",
        url: "https://godly.website",
        title: "Godly",
        description: "A curated feed of astronomically good web design.",
        keyword: "web design",
        order: 2,
      },
      {
        id: "minimal-gallery",
        url: "https://minimal.gallery",
        title: "Minimal Gallery",
        description: "A quiet archive of minimal, typography-led websites.",
        keyword: "minimal",
        order: 3,
      },
      {
        id: "httpster",
        url: "https://httpster.net",
        title: "HTTPster",
        description: "A long-running showcase of distinctive, well-built sites.",
        keyword: "showcase",
        order: 4,
      },
    ],
  },
];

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
