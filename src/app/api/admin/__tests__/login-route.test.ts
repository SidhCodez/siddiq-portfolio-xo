import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const authMocks = vi.hoisted(() => ({
  clearLoginFailures: vi.fn(),
  createSession: vi.fn(),
  getClientIp: vi.fn(),
  isAllowedAdmin: vi.fn(),
  isAdminConfigured: vi.fn(),
  isLoginRateLimited: vi.fn(),
  isSameOrigin: vi.fn(),
  recordLoginFailure: vi.fn(),
  sessionCookieOptions: vi.fn(),
  verifyPassword: vi.fn(),
}));

vi.mock("@/lib/admin/auth", () => ({
  ...authMocks,
  ADMIN_COOKIE: "__sid_admin",
}));

import { POST } from "@/app/api/admin/login/route";

function loginRequest(body: unknown) {
  return new NextRequest("http://localhost/api/admin/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("admin login route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authMocks.isAdminConfigured.mockReturnValue(true);
    authMocks.isSameOrigin.mockReturnValue(true);
    authMocks.getClientIp.mockReturnValue("127.0.0.1");
    authMocks.isLoginRateLimited.mockResolvedValue(false);
    authMocks.isAllowedAdmin.mockReturnValue(true);
    authMocks.verifyPassword.mockReturnValue(true);
    authMocks.clearLoginFailures.mockResolvedValue(undefined);
    authMocks.createSession.mockResolvedValue({ token: "signed", session: {} });
    authMocks.sessionCookieOptions.mockReturnValue({
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });
  });

  it("creates a secure session for an allowlisted admin", async () => {
    const response = await POST(
      loginRequest({ email: "admin@example.com", password: "correct" })
    );
    expect(response.status).toBe(200);
    expect(authMocks.createSession).toHaveBeenCalledWith("admin@example.com");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(response.headers.get("set-cookie")).toContain("Secure");
    expect(response.headers.get("set-cookie")).toContain("SameSite=strict");
  });

  it("returns a generic error for invalid or unallowlisted credentials", async () => {
    authMocks.isAllowedAdmin.mockReturnValue(false);
    const response = await POST(
      loginRequest({ email: "intruder@example.com", password: "wrong" })
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ ok: false, error: "Invalid credentials." });
    expect(authMocks.recordLoginFailure).toHaveBeenCalledWith("127.0.0.1");
    expect(authMocks.createSession).not.toHaveBeenCalled();
  });
});
