import { describe, expect, it } from "vitest";
import {
  LINK_COLLECTIONS,
  getLinkCount,
  getSortedCollections,
  searchLinks,
} from "@/data/links";

describe("links content layer", () => {
  it("sorts collections and links by their explicit order", () => {
    const collections = getSortedCollections();
    const order = collections.map((collection) => collection.order);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    for (const collection of collections) {
      const linkOrder = collection.links.map((link) => link.order);
      expect(linkOrder).toEqual([...linkOrder].sort((a, b) => a - b));
    }
    expect(getLinkCount()).toBe(
      LINK_COLLECTIONS.reduce(
        (total, collection) => total + collection.links.length,
        0
      )
    );
  });

  it("matches link keywords and titles case-insensitively", () => {
    expect(searchLinks("TAILWIND").map((result) => result.link.id)).toEqual([
      "tailwind",
    ]);
    expect(searchLinks("event loop").map((result) => result.link.id)).toEqual([
      "in-the-loop",
    ]);
  });

  it("matches link descriptions", () => {
    const ids = searchLinks("granular").map((result) => result.link.id);
    expect(ids).toContain("rethinking-reactivity");
  });

  it("returns every link of a collection when its name matches", () => {
    const results = searchLinks("motion");
    const collection = LINK_COLLECTIONS.find(
      (item) => item.id === "motion-tools"
    );

    expect(results).toHaveLength(collection?.links.length ?? 0);
    expect(
      results.every((result) => result.collection.id === "motion-tools")
    ).toBe(true);
  });

  it("returns nothing for an empty query", () => {
    expect(searchLinks("   ")).toEqual([]);
  });
});
