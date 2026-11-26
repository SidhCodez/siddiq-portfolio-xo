import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LinkIcon } from "@/components/link-icon";

describe("LinkIcon", () => {
  it("uses a safe custom icon with the link title as alt text", () => {
    render(
      <LinkIcon
        url="https://example.com/resource"
        iconUrl="https://cdn.example.com/icon.png"
        title="Example resource"
      />
    );

    const image = screen.getByRole("img", { name: "Example resource" });
    expect(image).toHaveAttribute("src", "https://cdn.example.com/icon.png");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(image).toHaveAttribute("width", "20");
    expect(image).toHaveAttribute("height", "20");
  });

  it("uses the domain favicon and falls back to a title initial on error", () => {
    render(
      <LinkIcon
        url="https://example.com/resource"
        iconUrl="javascript:alert(1)"
        title="Example resource"
      />
    );

    const image = screen.getByRole("img", { name: "Example resource" });
    expect(image.getAttribute("src")).toContain("google.com/s2/favicons");
    fireEvent.error(image);
    expect(screen.getByText("E")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
