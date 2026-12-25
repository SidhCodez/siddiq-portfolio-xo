import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { BuildInPublicTimeline } from "@/components/build-in-public-timeline";
import type { BuildEvent } from "@/data/build-in-public";

const EMBED_URL =
  "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1";
const POST_URL =
  "https://www.linkedin.com/feed/update/urn:li:ugcPost:7500228269515051009/";

const events: BuildEvent[] = [
  {
    id: "alpha",
    title: "Alpha",
    description: "A short caption for the first entry.",
    category: "AI Build",
    tags: ["AI"],
    date: "2026-12-14",
    embedUrl: EMBED_URL,
    order: 1,
  },
  {
    id: "beta",
    title: "Beta",
    description: "Legacy entry without an embed.",
    category: "Journal",
    tags: ["Journal"],
    date: "2026-10-01",
    linkUrl: "/projects/brain-dev",
    linkLabel: "Read the case study",
    order: 2,
  },
];

describe("BuildInPublicTimeline", () => {
  it("embeds LinkedIn posts and links back to the original post", () => {
    render(<BuildInPublicTimeline events={events} />);

    const iframe = screen.getByTitle("LinkedIn post: Alpha");
    expect(iframe).toHaveAttribute("src", EMBED_URL);
    expect(iframe).toHaveAttribute("height", "708");
    expect(
      screen.getByRole("link", { name: /open on linkedin/i })
    ).toHaveAttribute("href", POST_URL);

    expect(screen.getByText("A short caption for the first entry.")).toBeInTheDocument();
  });

  it("keeps entries without an embed readable as fallback cards", () => {
    render(<BuildInPublicTimeline events={events} />);

    expect(screen.queryByTitle("LinkedIn post: Beta")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /read the case study/i })
    ).toHaveAttribute("href", "/projects/brain-dev");
  });
});
