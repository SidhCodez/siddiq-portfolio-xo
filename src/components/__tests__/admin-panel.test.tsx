import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminPanel } from "@/components/admin/admin-panel";
import {
  getBuildEventsOrdered,
  type BuildEvent,
} from "@/data/build-in-public";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

const buildEvents: BuildEvent[] = [
  {
    id: "alpha",
    title: "Alpha",
    description: "First entry",
    category: "AI",
    tags: [],
    date: "2026-01-01",
    order: 1,
  },
  {
    id: "beta",
    title: "Beta",
    description: "Second entry",
    category: "AI",
    tags: [],
    date: "2026-01-02",
    order: 2,
  },
];

function renderPanel() {
  return render(
    <AdminPanel
      csrf="csrf"
      trajectory={[]}
      projects={[]}
      links={[]}
      posts={[]}
      certifications={[]}
      buildInPublic={buildEvents}
    />
  );
}

describe("AdminPanel build-in-public ordering", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps reordering local until Save all changes, then publishes the new order", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole("button", { name: /build in public/i }));
    await user.click(screen.getByRole("button", { name: "Move Alpha down" }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getAllByRole("button", { name: /^Move .* (up|down)$/ }).map((button) => button.getAttribute("aria-label"))
    ).toEqual([
      "Move Beta up",
      "Move Beta down",
      "Move Alpha up",
      "Move Alpha down",
    ]);

    await user.click(screen.getByRole("button", { name: /save all changes/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    const body = JSON.parse(String(init.body)) as {
      section: string;
      data: BuildEvent[];
    };

    expect(url).toBe("/api/admin/content");
    expect(body.section).toBe("buildInPublic");
    expect(body.data.map((event) => [event.id, event.order])).toEqual([
      ["beta", 1],
      ["alpha", 2],
    ]);
    expect(getBuildEventsOrdered(body.data).map((event) => event.id)).toEqual([
      "beta",
      "alpha",
    ]);
  });

  it("extracts the LinkedIn embed URL from pasted iframe code and saves it", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole("button", { name: /build in public/i }));
    const embedInput = screen.getByLabelText(/linkedin embed/i);
    await user.click(embedInput);
    await user.paste(
      '<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1" height="708" width="504" frameborder="0" allowfullscreen="" title="Embedded post"></iframe>'
    );

    expect(embedInput).toHaveValue(
      "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1"
    );
    expect(screen.getByTitle("LinkedIn embed preview")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /save all changes/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    const body = JSON.parse(String(init.body)) as {
      section: string;
      data: BuildEvent[];
    };

    expect(body.section).toBe("buildInPublic");
    expect(body.data[0].embedUrl).toBe(
      "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1"
    );
  });
});
