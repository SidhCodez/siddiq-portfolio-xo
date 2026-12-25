import buildEventsData from "../../content/build-in-public.json";

export interface BuildEvent {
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
export function formatBuildEventDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : date;
}

/** Explicit order first; dates break ties. Drag reordering in admin updates `order`. */
export function getBuildEventsOrdered(
  events: BuildEvent[] = BUILD_EVENTS
): BuildEvent[] {
  return [...events].sort(
    (a, b) => a.order - b.order || a.date.localeCompare(b.date)
  );
}

/**
 * Content lives in content/build-in-public.json so the hidden admin panel can
 * publish through Git. Importing the JSON keeps /build-in-public static.
 */
export const BUILD_EVENTS: BuildEvent[] = buildEventsData as BuildEvent[];

/** Order used on /build-in-public and in Content Studio. */
export const BUILD_EVENTS_BY_ORDER: BuildEvent[] = getBuildEventsOrdered(BUILD_EVENTS);

export function getBuildEventCount(events: BuildEvent[] = BUILD_EVENTS): number {
  return events.length;
}
