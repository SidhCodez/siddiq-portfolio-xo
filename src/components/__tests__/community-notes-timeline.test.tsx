import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CommunityNotesTimeline } from "@/components/community-notes-timeline";
import type { CommunityNote } from "@/data/community-notes";

const EMBED_URL =
  "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1";
const POST_URL =
  "https://www.linkedin.com/feed/update/urn:li:ugcPost:7500228269515051009/";

const events: CommunityNote[] = [
  {
    id: "alpha",
    title: "Alpha",
    description: "A short caption for the first entry.",
    category: "AI Build",
    tags: ["AI"],
    date: "2026-12-14",
    embedUrl: EMBED_URL,
    linkUrl: POST_URL,
    linkLabel: "Open on LinkedIn",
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

describe("CommunityNotesTimeline", () => {
  it("shows each event in the original stepper style with its date, description, and link", () => {
    render(<CommunityNotesTimeline events={events} />);

    expect(
      screen.getByRole("heading", { name: /community notes/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.getByText("A short caption for the first entry.")).toBeInTheDocument();
    expect(screen.getByText("AI Build · 14-12-2026")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /open on linkedin/i })).toHaveAttribute(
      "href",
      POST_URL
    );
    expect(screen.queryByTitle("LinkedIn post: Alpha")).not.toBeInTheDocument();
  });

  it("includes each event as a step", () => {
    render(<CommunityNotesTimeline events={events} />);

    expect(screen.getByRole("button", { name: "Step 2: Beta" })).toBeInTheDocument();
  });

  it("shows an empty state when there are no events", () => {
    render(<CommunityNotesTimeline events={[]} />);

    expect(
      screen.getByRole("heading", { name: "The next entry is still being built." })
    ).toBeInTheDocument();
  });
});
