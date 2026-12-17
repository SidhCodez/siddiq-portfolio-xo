import type { Metadata } from "next";
import { BuildInPublicTimeline } from "@/components/build-in-public-timeline";
import {
  BUILD_EVENTS_CHRONOLOGICAL,
  getBuildEventCount,
} from "@/data/build-in-public";

const eventCount = getBuildEventCount();
const description = `A quarter-by-quarter build log of ${eventCount} hackathons, events, and shipped projects — what was built, what was learned, and where it went next.`;

export const metadata: Metadata = {
  title: "Build in Public",
  description,
  alternates: { canonical: "/build-in-public" },
  openGraph: {
    type: "website",
    title: "Build in Public — Siddiq",
    description,
    url: "/build-in-public",
  },
  twitter: {
    card: "summary_large_image",
    title: "Build in Public — Siddiq",
    description,
    images: ["/opengraph-image"],
  },
};

export default function BuildInPublicPage() {
  return (
    <>
      <h1 className="sr-only">
        Build in Public — hackathons, events, and the work between them
      </h1>
      <BuildInPublicTimeline events={BUILD_EVENTS_CHRONOLOGICAL} />
    </>
  );
}
