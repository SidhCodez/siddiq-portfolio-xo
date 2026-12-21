import type { Metadata } from "next";
import { LinksDirectory } from "@/components/links-directory";
import { getLinkCount } from "@/data/links";
import { getLiveLinkCollections } from "@/lib/links/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const collections = await getLiveLinkCollections();
  const linkCount = getLinkCount(collections);
  const collectionCount = collections.length;
  const description = `${linkCount} hand-picked talks and resources, grouped into ${collectionCount} collections — frontend architecture, design systems, performance, security and the web at large.`;

  return {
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
}

export default async function LinksPage() {
  const collections = await getLiveLinkCollections();
  return <LinksDirectory collections={collections} />;
}
