import type { Metadata } from "next";
import { BuildInPublicTimeline } from "@/components/build-in-public-timeline";
import { COMMUNITY_NOTES_BY_ORDER, getBuildEventCount } from "@/data/community-notes";

const eventCount = getBuildEventCount();
const description = `A dated field log of ${eventCount} community events, meet-ups, and hackathons.`;

export const metadata: Metadata = {
  title: "Community Notes",
  description,
  alternates: { canonical: "/community-notes" },
  openGraph: { type: "website", title: "Community Notes — Siddiq", description, url: "/community-notes" },
  twitter: { card: "summary_large_image", title: "Community Notes — Siddiq", description, images: ["/opengraph-image"] },
};

export default function CommunityNotesPage() {
  return <><h1 className="sr-only">Community Notes — events, meet-ups, and hackathons</h1><BuildInPublicTimeline events={COMMUNITY_NOTES_BY_ORDER} /></>;
}
