import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import type { Role } from "@/interfaces";
import { ACCESS_TOKEN_COOKIE } from "@/lib/session";
import { proxy, resolveProxyAction } from "@/proxy";

const TEST_SECRET = "unit-test-jwt-secret-key";

function toBase64Url(input: string | Uint8Array): string {
  const bytes =
    typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function signTestJwt(
  payload: { id: string; email: string; role: Role; exp: number },
  secret = TEST_SECRET,
): Promise<string> {
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = toBase64Url(JSON.stringify(payload));
  const data = `${header}.${body}`;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(data),
  );
  return `${data}.${toBase64Url(new Uint8Array(signature))}`;
}

describe("proxy / resolveProxyAction", () => {
  const futureExp = () => Math.floor(Date.now() / 1000) + 3600;
  const pastExp = () => Math.floor(Date.now() / 1000) - 60;

  it("redirects unauthenticated /dashboard/tenant to /login with encoded redirect", async () => {
    const action = await resolveProxyAction({
      pathname: "/dashboard/tenant",
      jwtSecret: TEST_SECRET,
    });

    expect(action).toEqual({
      type: "redirect",
      destination: "/login?redirect=%2Fdashboard%2Ftenant",
      clearCookies: false,
    });
  });

  it("clears stale cookies and redirects to /login for expired or malformed tokens without looping", async () => {
    const expiredToken = await signTestJwt({
      id: "owner-1",
      email: "owner@example.com",
      role: "OWNER",
      exp: pastExp(),
    });

    const expiredAction = await resolveProxyAction({
      pathname: "/dashboard/owner",
      accessToken: expiredToken,
      jwtSecret: TEST_SECRET,
    });

    expect(expiredAction).toEqual({
      type: "redirect",
      destination: "/login?redirect=%2Fdashboard%2Fowner",
      clearCookies: true,
    });

    const malformedAction = await resolveProxyAction({
      pathname: "/dashboard/owner",
      accessToken: "not.a.valid-jwt",
      jwtSecret: TEST_SECRET,
    });

    expect(malformedAction).toEqual({
      type: "redirect",
      destination: "/login?redirect=%2Fdashboard%2Fowner",
      clearCookies: true,
    });

    // Navigating to /login with the same stale token must NOT redirect (no infinite loop)
    const loginFollowUp = await resolveProxyAction({
      pathname: "/login",
      accessToken: expiredToken,
      jwtSecret: TEST_SECRET,
    });

    expect(loginFollowUp).toEqual({
      type: "next",
      clearCookies: true,
    });
  });

  it("ignores client-tampered role=ADMIN cookie when JWT carries TENANT and redirects /dashboard/admin to /dashboard/tenant", async () => {
    const tenantToken = await signTestJwt({
      id: "tenant-1",
      email: "tenant@example.com",
      role: "TENANT",
      exp: futureExp(),
    });

    const action = await resolveProxyAction({
      pathname: "/dashboard/admin",
      accessToken: tenantToken,
      jwtSecret: TEST_SECRET,
    });

    expect(action).toEqual({
      type: "redirect",
      destination: "/dashboard/tenant",
    });

    // Also verify proxy() ignores a forged role=ADMIN cookie alongside the TENANT JWT
    const previousSecret = process.env.JWT_ACCESS_SECRET;
    process.env.JWT_ACCESS_SECRET = TEST_SECRET;
    try {
      const request = new NextRequest("http://localhost:3000/dashboard/admin", {
        headers: {
          cookie: `${ACCESS_TOKEN_COOKIE}=${tenantToken}; role=ADMIN`,
        },
      });
      const response = await proxy(request);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/dashboard/tenant",
      );
    } finally {
      process.env.JWT_ACCESS_SECRET = previousSecret;
    }
  });

  it("allows valid ADMIN JWT on /dashboard/admin and redirects /login to /dashboard/admin", async () => {
    const adminToken = await signTestJwt({
      id: "admin-1",
      email: "admin@example.com",
      role: "ADMIN",
      exp: futureExp(),
    });

    const dashboardAction = await resolveProxyAction({
      pathname: "/dashboard/admin",
      accessToken: adminToken,
      jwtSecret: TEST_SECRET,
    });
    expect(dashboardAction).toEqual({ type: "next" });

    const loginAction = await resolveProxyAction({
      pathname: "/login",
      accessToken: adminToken,
      jwtSecret: TEST_SECRET,
    });
    expect(loginAction).toEqual({
      type: "redirect",
      destination: "/dashboard/admin",
    });
  });

  it("redirects valid OWNER JWT accessing /dashboard/tenant to /dashboard/owner", async () => {
    const ownerToken = await signTestJwt({
      id: "owner-1",
      email: "owner@example.com",
      role: "OWNER",
      exp: futureExp(),
    });

    const action = await resolveProxyAction({
      pathname: "/dashboard/tenant",
      accessToken: ownerToken,
      jwtSecret: TEST_SECRET,
    });

    expect(action).toEqual({
      type: "redirect",
      destination: "/dashboard/owner",
    });
  });
});
