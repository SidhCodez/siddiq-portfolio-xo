import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminPanel } from "@/components/admin/admin-panel";
import {
  getCommunityNotesOrdered,
  type CommunityNote,
} from "@/data/community-notes";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

const communityNotes: CommunityNote[] = [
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
      communityNotes={communityNotes}
    />
  );
}

describe("AdminPanel community notes ordering", () => {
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

    await user.click(screen.getByRole("button", { name: /community notes/i }));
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
      data: CommunityNote[];
    };

    expect(url).toBe("/api/admin/content");
    expect(body.section).toBe("communityNotes");
    expect(body.data.map((event) => [event.id, event.order])).toEqual([
      ["beta", 1],
      ["alpha", 2],
    ]);
    expect(getCommunityNotesOrdered(body.data).map((event) => event.id)).toEqual([
      "beta",
      "alpha",
    ]);
  });

  it("turns a pasted LinkedIn embed iframe into an embed-only entry and saves it", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole("button", { name: /community notes/i }));
    const embedInput = screen.getByLabelText(/paste linkedin post link/i);
    await user.click(embedInput);
    await user.paste(
      '<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1" height="708" width="504" frameborder="0" allowfullscreen="" title="Embedded post"></iframe>'
    );

    expect(embedInput).toHaveValue("");
    expect(screen.getByTitle("LinkedIn embed preview")).toHaveAttribute(
      "src",
      "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1"
    );

    await user.click(screen.getByRole("button", { name: /save all changes/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    const body = JSON.parse(String(init.body)) as {
      section: string;
      data: CommunityNote[];
    };

    expect(body.section).toBe("communityNotes");
    expect(body.data).toHaveLength(3);
    expect(body.data[2]).toMatchObject({
      title: "",
      description: "",
      category: "",
      embedUrl:
        "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1",
      order: 3,
    });
  });

  it("resolves pasted lnkd.in short links into embed entries", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url === "/api/admin/linkedin") {
        return {
          ok: true,
          json: async () => ({
            ok: true,
            embedUrl:
              "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1",
          }),
        };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole("button", { name: /community notes/i }));
    const embedInput = screen.getByLabelText(/paste linkedin post link/i);
    await user.click(embedInput);
    await user.paste("https://lnkd.in/p/gKtWAXfU");

    await waitFor(() =>
      expect(screen.getByTitle("LinkedIn embed preview")).toHaveAttribute(
        "src",
        "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1"
      )
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/linkedin",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("turns a pasted LinkedIn post URL into an embed entry", async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole("button", { name: /community notes/i }));
    const embedInput = screen.getByLabelText(/paste linkedin post link/i);
    await user.click(embedInput);
    await user.paste(
      "https://www.linkedin.com/posts/siddiq-dev_friendsofscreatelabs-momswatching-buildinpublic-share-7539975899526656000-S_jH/?utm_source=share"
    );

    expect(screen.getByTitle("LinkedIn embed preview")).toHaveAttribute(
      "src",
      "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1"
    );
  });
});
