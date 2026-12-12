import { describe, expect, it } from "vitest";
import { detectImageType, safeImageName } from "@/lib/admin/upload";

const bytes = (...values: number[]) => Uint8Array.from(values);

describe("certificate image uploads", () => {
  it("sniffs only real image headers", () => {
    expect(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0))).toBe("jpg");
    expect(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0))).toBe("png");
    expect(
      detectImageType(bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50))
    ).toBe("webp");
    expect(detectImageType(new TextEncoder().encode("<svg>not allowed</svg>"))).toBeNull();
  });

  it("slugifies the filename and keeps the extension", () => {
    expect(safeImageName("../../My Cert Scan.PDF", "jpg")).toMatch(
      /^my-cert-scan-[a-z0-9]+\.jpg$/
    );
    expect(safeImageName("Screenshot 2026-01-02 at 10.31.png", "png")).toMatch(
      /^screenshot-2026-01-02-at-10-31-[a-z0-9]+\.png$/
    );
    expect(safeImageName("???", "webp")).toMatch(/^certificate-[a-z0-9]+\.webp$/);
  });
});
