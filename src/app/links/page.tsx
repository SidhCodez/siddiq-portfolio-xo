import type { Metadata } from "next";
import { LinksDirectory } from "@/components/links-directory";
import { LINK_COLLECTIONS, getLinkCount } from "@/data/links";

const linkCount = getLinkCount();
const collectionCount = LINK_COLLECTIONS.length;
const description = `${linkCount} hand-picked talks and resources, grouped into ${collectionCount} collections — frontend architecture, design systems, performance, security and the web at large.`;

export const metadata: Metadata = {
  title: "Links",
  description,
  alternates: { canonical: "/links" },
  openGraph: {
    type: "website",
    title: "Links — Siddiq",
    description,
    url: "/links",
  },
  twitter: {
    card: "summary_large_image",
    title: "Links — Siddiq",
    description,
    images: ["/opengraph-image"],
  },
};

export default function LinksPage() {
  return <LinksDirectory />;
}
