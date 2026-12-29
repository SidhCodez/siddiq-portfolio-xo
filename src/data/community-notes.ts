import communityNotesData from "../../content/community-notes.json";

export interface CommunityNote {
  id: string;
  title: string;
  description: string;
  category: string;
  /** Short event tags such as "AI", "Hackathon" or the host city. */
  tags: string[];
  /** ISO calendar date, e.g. "2026-12-14". Shown on the site as DD-MM-YYYY. */
  date: string;
  /** Canonical LinkedIn embed URL rendered inline as an iframe. */
  embedUrl?: string;
  /** Optional http(s) URL or site path opened by the card's read-more link. */
  linkUrl?: string;
  /** Optional label for the read-more link; defaults to "Read more". */
  linkLabel?: string;
  /** Display order set in Content Studio (drag to reorder). */
  order: number;
}

/** Convert an ISO date (YYYY-MM-DD) to the site's DD-MM-YYYY display format. */
export function formatCommunityNoteDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : date;
}

/** Explicit order first; dates break ties. Drag reordering in admin updates `order`. */
export function getCommunityNotesOrdered(
  events: CommunityNote[] = COMMUNITY_NOTES
): CommunityNote[] {
  return [...events].sort(
    (a, b) => a.order - b.order || a.date.localeCompare(b.date)
  );
}

/**
 * Content lives in content/community-notes.json so the hidden admin panel can
 * publish through Git. Importing the JSON keeps /community-notes static.
 */
export const COMMUNITY_NOTES: CommunityNote[] = communityNotesData as CommunityNote[];

/** Order used on /community-notes and in Content Studio. */
export const COMMUNITY_NOTES_BY_ORDER: CommunityNote[] = getCommunityNotesOrdered(COMMUNITY_NOTES);

export function getCommunityNoteCount(events: CommunityNote[] = COMMUNITY_NOTES): number {
  return events.length;
}
