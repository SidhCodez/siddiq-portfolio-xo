import buildEventsData from "../../content/build-in-public.json";

export type BuildEventStatus = "Completed" | "Ongoing" | "Upcoming";

export interface BuildEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  status: BuildEventStatus;
  /** ISO calendar date, e.g. "2026-12-14". Shown on the site as DD-MM-YYYY. */
  date: string;
  /** Optional http(s) URL or site path opened by the card's read-more link. */
  linkUrl?: string;
  /** Optional label for the read-more link; defaults to "Read more". */
  linkLabel?: string;
  order: number;
}

/** Convert an ISO date (YYYY-MM-DD) to the site's DD-MM-YYYY display format. */
export function formatBuildEventDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : date;
}

/** Oldest date first; explicit order breaks ties on the same date. */
export function getBuildEventsChronological(
  events: BuildEvent[] = BUILD_EVENTS
): BuildEvent[] {
  return [...events].sort(
    (a, b) => a.date.localeCompare(b.date) || a.order - b.order
  );
}

/**
 * Content lives in content/build-in-public.json so the hidden admin panel can
 * publish through Git. Importing the JSON keeps /build-in-public static.
 */
export const BUILD_EVENTS: BuildEvent[] = buildEventsData as BuildEvent[];

/** Chronological order used by the admin editor. */
export const BUILD_EVENTS_BY_ORDER = getBuildEventsChronological(BUILD_EVENTS);

/** Oldest first: the order the scroll-driven build journey tells the story in. */
export const BUILD_EVENTS_CHRONOLOGICAL: BuildEvent[] =
  getBuildEventsChronological();

export function getBuildEventCount(events: BuildEvent[] = BUILD_EVENTS): number {
  return events.length;
}
