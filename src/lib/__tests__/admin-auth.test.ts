import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { randomBytes, scryptSync } from "node:crypto";
import {
  createSession,
  getAdminPath,
  isAllowedAdmin,
  isLoginRateLimited,
  recordLoginFailure,
  clearLoginFailures,
  revokeSession,
  sessionCookieOptions,
  verifyPassword,
  verifySession,
} from "@/lib/admin/auth";

const PASSWORD = "test-password-123";

describe("admin auth", () => {
  beforeEach(() => {
    const salt = randomBytes(8).toString("hex");
    process.env.ADMIN_PASSWORD_HASH = `scrypt$${salt}$${scryptSync(
      PASSWORD,
      salt,
      64
    ).toString("hex")}`;
    process.env.ADMIN_SESSION_SECRET = "test-session-secret-32-chars-minimum";
    process.env.ADMIN_PATH = "manage-test-12";
    process.env.ADMIN_ALLOWLIST = "admin@example.com";
  });

  afterEach(() => {
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_SESSION_SECRET;
    delete process.env.ADMIN_PATH;
    delete process.env.ADMIN_ALLOWLIST;
    vi.useRealTimers();
  });

  it("verifies the configured password only", () => {
    expect(verifyPassword(PASSWORD)).toBe(true);
    expect(verifyPassword("wrong-password")).toBe(false);
  });

  it("accepts escaped dollar signs from local Next.js env files", () => {
    process.env.ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH?.replace(/\$/g, "\\$");
    expect(verifyPassword(PASSWORD)).toBe(true);
  });

  it("exposes the env-configured admin path", () => {
    expect(getAdminPath()).toBe("manage-test-12");
  });

  it("enforces the configured admin allowlist and secure session cookies", () => {
    expect(isAllowedAdmin("ADMIN@example.com")).toBe(true);
    expect(isAllowedAdmin("other@example.com")).toBe(false);
    expect(sessionCookieOptions()).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "strict",
    });
  });

  it("limits repeated login failures", async () => {
    const ip = "192.0.2.25";
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await recordLoginFailure(ip);
    }
    expect(await isLoginRateLimited(ip)).toBe(true);
    await clearLoginFailures(ip);
    expect(await isLoginRateLimited(ip)).toBe(false);
  });

  it("signs sessions and rejects tampered tokens", async () => {
    const { token, session } = await createSession("admin@example.com");

    expect(await verifySession(token)).toEqual(session);
    expect(await verifySession(`${token}x`)).toBeNull();
    expect(await verifySession("not-a-token")).toBeNull();
  });

  it("expires sessions and revokes them on logout", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const { token } = await createSession("admin@example.com");

    vi.setSystemTime(new Date("2026-01-01T09:00:00Z"));
    expect(await verifySession(token)).toBeNull();

    const fresh = (await createSession("admin@example.com")).token;
    await revokeSession(fresh);
    expect(await verifySession(fresh)).toBeNull();
  });
});
