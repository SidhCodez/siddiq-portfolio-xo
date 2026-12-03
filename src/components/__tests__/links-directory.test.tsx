import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LinksDirectory } from "@/components/links-directory";
import { getSortedCollections } from "@/data/links";

describe("LinksDirectory", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens the search overlay with / and filters links", async () => {
    const user = userEvent.setup();
    render(<LinksDirectory />);

    fireEvent.keyDown(document, { key: "/" });
    const input = await screen.findByPlaceholderText(/search links/i);
    const dialog = screen.getByRole("dialog");

    await user.type(input, "tailwind");

    expect(within(dialog).getByText("Tailwind CSS")).toBeInTheDocument();
    expect(within(dialog).queryByText("Viem")).not.toBeInTheDocument();
  });

  it("opens the selected link on Enter and closes on Escape", async () => {
    const open = vi
      .spyOn(window, "open")
      .mockImplementation(() => null);
    const user = userEvent.setup();
    render(<LinksDirectory />);

    fireEvent.keyDown(document, { key: "/" });
    const input = await screen.findByPlaceholderText(/search links/i);

    await user.type(input, "tailwind{Enter}");
    expect(open).toHaveBeenCalledWith(
      "https://tailwindcss.com/docs",
      "_blank",
      "noopener,noreferrer"
    );

    fireEvent.keyDown(document, { key: "/" });
    await user.keyboard("{Escape}");
    expect(
      screen.queryByPlaceholderText(/search links/i)
    ).not.toBeInTheDocument();
  });

  it("opens a folder and shows every link in that collection", async () => {
    const user = userEvent.setup();
    render(<LinksDirectory />);

    const collection = getSortedCollections().reduce((largest, item) =>
      item.links.length > largest.links.length ? item : largest
    );

    const heading = screen.getByText(collection.title);
    const card = heading.closest("article");
    expect(card).not.toBeNull();
    await user.click(within(card as HTMLElement).getByRole("button"));

    const dialog = screen.getByRole("dialog", { name: collection.title });
    expect(within(dialog).getAllByRole("link")).toHaveLength(
      collection.links.length
    );
    expect(within(dialog).getAllByRole("link")[0]).toHaveAttribute(
      "href",
      collection.links[0].url
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
