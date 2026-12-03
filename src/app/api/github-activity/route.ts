import { NextResponse, type NextRequest } from "next/server";
import { GITHUB_USERNAME } from "@/lib/site";

export const runtime = "nodejs";
export const revalidate = 3600;

const CALENDAR_URL = "https://github-contributions-api.jogruber.de/v4";
const GITHUB_API = "https://api.github.com/users";
const CACHE_SECONDS = 60 * 60;

type CalendarDay = { date: string; count: number; level: number };
type PushEvent = {
  type?: string;
  repo?: { name?: string };
  payload?: { commits?: unknown[] };
};

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get("username");
  if (!username || username.toLowerCase() !== GITHUB_USERNAME.toLowerCase()) {
    return NextResponse.json({ error: "Unknown GitHub profile." }, { status: 400 });
  }

  try {
    const [calendarResponse, eventsResponse] = await Promise.all([
      fetch(`${CALENDAR_URL}/${GITHUB_USERNAME}?y=last`, {
        headers: { Accept: "application/json" },
        next: { revalidate: CACHE_SECONDS },
      }).catch(() => null),
      fetch(`${GITHUB_API}/${GITHUB_USERNAME}/events/public?per_page=100`, {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        next: { revalidate: CACHE_SECONDS },
      }).catch(() => null),
    ]);

    if (!calendarResponse?.ok) {
      return NextResponse.json(
        { error: "The contribution calendar is temporarily unavailable." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const calendar = (await calendarResponse.json()) as {
      contributions?: CalendarDay[];
    };
    const contributions = Array.isArray(calendar.contributions)
      ? calendar.contributions.filter(
          (day) =>
            /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
            Number.isFinite(day.count) &&
            Number.isFinite(day.level)
        )
      : [];

    let repos: { name: string; count: number; href: string; avatarUrl?: string }[] = [];
    if (eventsResponse?.ok) {
      const events = (await eventsResponse.json()) as PushEvent[];
      const counts = new Map<string, number>();
      for (const event of events) {
        const fullName = event.repo?.name;
        if (event.type !== "PushEvent" || !fullName) continue;
        counts.set(
          fullName,
          (counts.get(fullName) ?? 0) + (event.payload?.commits?.length || 1)
        );
      }

      repos = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([fullName, count]) => {
          const owner = fullName.split("/")[0];
          return {
            name: fullName.split("/").at(-1) ?? fullName,
            count,
            href: `https://github.com/${fullName}`,
            ...(owner.toLowerCase() === GITHUB_USERNAME.toLowerCase()
              ? {}
              : { avatarUrl: `https://github.com/${owner}.png?size=64` }),
          };
        });
    }

    return NextResponse.json(
      { contributions, repos },
      {
        headers: {
          "Cache-Control": `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS}`,
        },
      }
    );
  } catch (error) {
    console.error("[github-activity] refresh failed:", error);
    return NextResponse.json(
      { error: "Could not refresh GitHub activity." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
