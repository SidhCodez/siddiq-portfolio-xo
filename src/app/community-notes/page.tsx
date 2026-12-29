import type { Metadata } from "next";
import { CommunityNotesTimeline } from "@/components/community-notes-timeline";
import {
  COMMUNITY_NOTES_BY_ORDER,
  getCommunityNoteCount,
} from "@/data/community-notes";

const eventCount = getCommunityNoteCount();
const description = `A dated collection of ${eventCount} community notes from hackathons, events, and shipped projects — what was built, what was learned, and where it went next.`;

export const metadata: Metadata = {
  title: "Community notes",
  description,
  alternates: { canonical: "/community-notes" },
  openGraph: {
    type: "website",
    title: "Community notes — Siddiq",
    description,
    url: "/community-notes",
  },
  twitter: {
    card: "summary_large_image",
    title: "Community notes — Siddiq",
    description,
    images: ["/opengraph-image"],
  },
};

export default function CommunityNotesPage() {
  return (
    <>
      <h1 className="sr-only">
        Community notes — hackathons, events, and the work between them
      </h1>
      <CommunityNotesTimeline events={COMMUNITY_NOTES_BY_ORDER} />
    </>
  );
}
