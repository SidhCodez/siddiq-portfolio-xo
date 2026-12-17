import buildEventsData from "../../content/build-in-public.json";

export type BuildEventStatus = "Completed" | "Ongoing" | "Upcoming";
export type BuildQuarterKey = "Q1" | "Q2" | "Q3" | "Q4";

export interface BuildEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  status: BuildEventStatus;
  /** Four-digit display year, e.g. "2026". */
  year: string;
  quarter: BuildQuarterKey;
  /** Optional http(s) URL or site path opened by the card's read-more link. */
  linkUrl?: string;
  /** Optional label for the read-more link; defaults to "Read more". */
  linkLabel?: string;
  order: number;
}

export interface BuildQuarter {
  key: string;
  label: BuildQuarterKey;
  year: string;
  period: string;
  items: BuildEvent[];
}

export const QUARTER_PERIODS: Record<BuildQuarterKey, string> = {
  Q1: "Jan – Mar",
  Q2: "Apr – Jun",
  Q3: "Jul – Sep",
  Q4: "Oct – Dec",
};

const QUARTER_ORDER: Record<BuildQuarterKey, number> = {
  Q1: 1,
  Q2: 2,
  Q3: 3,
  Q4: 4,
};

/**
 * Content lives in content/build-in-public.json so the hidden admin panel can
 * publish through Git. Importing the JSON keeps /build-in-public static.
 */
export const BUILD_EVENTS: BuildEvent[] = buildEventsData as BuildEvent[];

export const BUILD_EVENTS_BY_ORDER = [...BUILD_EVENTS].sort(
  (a, b) => a.order - b.order
);

/** Newest year and quarter first; explicit order breaks ties inside a quarter. */
export const BUILD_QUARTERS: BuildQuarter[] = getBuildQuarters();

/** Oldest first: the order the scroll-driven build journey tells the story in. */
export const BUILD_EVENTS_CHRONOLOGICAL: BuildEvent[] =
  getBuildEventsChronological();

export function getBuildEventsChronological(
  events: BuildEvent[] = BUILD_EVENTS
): BuildEvent[] {
  return [...events].sort(
    (a, b) =>
      Number(a.year) - Number(b.year) ||
      QUARTER_ORDER[a.quarter] - QUARTER_ORDER[b.quarter] ||
      a.order - b.order
  );
}

export function getBuildQuarters(events: BuildEvent[] = BUILD_EVENTS): BuildQuarter[] {
  const groups = new Map<string, BuildEvent[]>();

  for (const event of events) {
    const key = `${event.year}-${event.quarter}`;
    const group = groups.get(key) ?? [];
    group.push(event);
    groups.set(key, group);
  }

  return [...groups.entries()]
    .map(([key, items]) => {
      const [year, quarter] = key.split("-") as [string, BuildQuarterKey];
      return {
        key,
        label: quarter,
        year,
        period: QUARTER_PERIODS[quarter],
        items: [...items].sort((a, b) => a.order - b.order),
      };
    })
    .sort(
      (a, b) =>
        Number(b.year) - Number(a.year) ||
        QUARTER_ORDER[b.label] - QUARTER_ORDER[a.label]
    );
}

export function getBuildEventCount(events: BuildEvent[] = BUILD_EVENTS): number {
  return events.length;
}
