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
  it("embeds LinkedIn posts with title, tags, and external link without redundant description", () => {
    render(<BuildInPublicTimeline events={events} />);

    const iframe = screen.getByTitle("LinkedIn post: Alpha");
    expect(iframe).toHaveAttribute("src", EMBED_URL);
    expect(iframe).toHaveAttribute("height", "540");
    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
    const links = screen.getAllByRole("link", { name: /open on linkedin/i });
    expect(links.length).toBeGreaterThanOrEqual(1);
    for (const link of links) {
      expect(link).toHaveAttribute("href", POST_URL);
    }
    expect(
      screen.queryByText("A short caption for the first entry.")
    ).not.toBeInTheDocument();
  });

  it("normalizes a raw iframe from content at render time", () => {
    render(
      <BuildInPublicTimeline
        events={[
          {
            ...events[0],
            id: "raw",
            title: "",
            description: "",
            embedUrl:
              '<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1" height="540" width="504"></iframe>',
          },
        ]}
      />
    );

    expect(screen.getByTitle("LinkedIn post: Entry 1")).toHaveAttribute(
      "src",
      "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1"
    );
  });

  it("keeps entries without an embed readable as fallback cards", () => {
    render(<BuildInPublicTimeline events={events} />);

    expect(screen.queryByTitle("LinkedIn post: Beta")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /read the case study/i })
    ).toHaveAttribute("href", "/projects/brain-dev");
  });
});
