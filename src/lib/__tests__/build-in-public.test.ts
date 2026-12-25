import { describe, expect, it } from "vitest";
import {
  getLinkedInPostUrl,
  isLinkedInEmbedUrl,
  isLinkedInShortUrl,
  toLinkedInEmbedUrl,
} from "@/lib/build-in-public";

const EXAMPLE_IFRAME =
  '<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1" height="708" width="504" frameborder="0" allowfullscreen="" title="Embedded post"></iframe>';
const EXAMPLE_EMBED =
  "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1";
const EXAMPLE_POST =
  "https://www.linkedin.com/feed/update/urn:li:ugcPost:7500228269515051009/";

describe("LinkedIn build-in-public helpers", () => {
  it("extracts a safe embed URL from a pasted LinkedIn iframe", () => {
    expect(toLinkedInEmbedUrl(EXAMPLE_IFRAME)).toBe(EXAMPLE_EMBED);
  });

  it("normalizes LinkedIn feed and embed URLs", () => {
    expect(toLinkedInEmbedUrl(EXAMPLE_EMBED)).toBe(EXAMPLE_EMBED);
    expect(toLinkedInEmbedUrl(EXAMPLE_POST)).toBe(EXAMPLE_EMBED);
    expect(
      toLinkedInEmbedUrl(
        "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009"
      )
    ).toBe(EXAMPLE_EMBED);
  });

  it("rejects iframes and URLs that are not LinkedIn embeds", () => {
    expect(
      toLinkedInEmbedUrl('<iframe src="https://evil.example/embed"></iframe>')
    ).toBeNull();
    expect(toLinkedInEmbedUrl("javascript:alert(1)")).toBeNull();
    expect(toLinkedInEmbedUrl("")).toBeNull();
  });

  it("only treats canonical LinkedIn embed URLs as embeddable", () => {
    expect(isLinkedInEmbedUrl(EXAMPLE_EMBED)).toBe(true);
    expect(isLinkedInEmbedUrl(EXAMPLE_POST)).toBe(false);
    expect(isLinkedInEmbedUrl("https://evil.example/embed")).toBe(false);
  });

  it("normalizes LinkedIn posts activity, share and ugcPost URLs", () => {
    const embed =
      "https://www.linkedin.com/embed/feed/update/urn:li:activity:7500228269515051009?collapsed=1";
    expect(
      toLinkedInEmbedUrl(
        "https://www.linkedin.com/posts/siddiq_build-log-activity-7500228269515051009-abc/?utm_source=share"
      )
    ).toBe(embed);
    expect(getLinkedInPostUrl(embed)).toBe(
      "https://www.linkedin.com/feed/update/urn:li:activity:7500228269515051009/"
    );

    expect(
      toLinkedInEmbedUrl(
        "https://www.linkedin.com/posts/siddiq-dev_friendsofscreatelabs-momswatching-buildinpublic-share-7539975899526656000-S_jH/?utm_source=share&utm_medium=member_desktop"
      )
    ).toBe(
      "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1"
    );

    expect(
      toLinkedInEmbedUrl(
        "https://www.linkedin.com/posts/siddiq_build-ugcPost-7500228269515051009-xyz"
      )
    ).toBe(
      "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500228269515051009?collapsed=1"
    );
  });

  it("normalizes share iframes, including the exact embed snippet LinkedIn gives", () => {
    const shareEmbed =
      "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1";
    const iframe =
      '<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1" height="540" width="504" frameborder="0" allowfullscreen="" title="Embedded post"></iframe>';

    expect(toLinkedInEmbedUrl(iframe)).toBe(shareEmbed);
    expect(isLinkedInEmbedUrl(shareEmbed)).toBe(true);
    expect(getLinkedInPostUrl(shareEmbed)).toBe(
      "https://www.linkedin.com/feed/update/urn:li:share:7539975899526656000/"
    );
  });

  it("identifies lnkd.in short links without accepting other hosts", () => {
    expect(isLinkedInShortUrl("https://lnkd.in/p/gKtWAXfU")).toBe(true);
    expect(isLinkedInShortUrl("https://www.lnkd.in/p/gKtWAXfU")).toBe(true);
    expect(isLinkedInShortUrl("https://evil.example/p/gKtWAXfU")).toBe(false);
    expect(isLinkedInShortUrl("http://lnkd.in/p/gKtWAXfU")).toBe(false);
  });

  it("returns a public LinkedIn link from an embed URL", () => {
    expect(getLinkedInPostUrl(EXAMPLE_EMBED)).toBe(EXAMPLE_POST);
    expect(getLinkedInPostUrl("https://evil.example/embed")).toBeUndefined();
  });
});
