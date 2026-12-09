import { type NextRequest, NextResponse } from "next/server";
import { getDashboardPath } from "@/lib/auth";
import {
  ACCESS_TOKEN_COOKIE,
  clearSessionCookies,
  verifySessionToken,
} from "@/lib/session";

export type ProxyAction =
  | { type: "next"; clearCookies?: boolean }
  | { type: "redirect"; destination: string; clearCookies?: boolean };

export async function resolveProxyAction(input: {
  pathname: string;
  accessToken?: string;
  jwtSecret?: string;
}): Promise<ProxyAction> {
  const { pathname, accessToken, jwtSecret } = input;
  const session = await verifySessionToken(accessToken, jwtSecret);
  const isAuthenticated = session !== null;
  const hasStaleCookie = Boolean(accessToken && !isAuthenticated);

  if (pathname === "/login" || pathname === "/register") {
    if (isAuthenticated) {
      return {
        type: "redirect",
        destination: getDashboardPath(session.role),
      };
    }
    return { type: "next", clearCookies: hasStaleCookie };
  }

  if (pathname.startsWith("/dashboard")) {
    if (!isAuthenticated) {
      return {
        type: "redirect",
        destination: `/login?redirect=${encodeURIComponent(pathname)}`,
        clearCookies: hasStaleCookie,
      };
    }

    if (pathname === "/dashboard" || pathname === "/dashboard/") {
      return {
        type: "redirect",
        destination: getDashboardPath(session.role),
      };
    }

    const role = session.role;

    if (pathname.startsWith("/dashboard/admin") && role !== "ADMIN") {
      return { type: "redirect", destination: getDashboardPath(role) };
    }

    if (pathname.startsWith("/dashboard/owner") && role !== "OWNER") {
      return { type: "redirect", destination: getDashboardPath(role) };
    }

    if (pathname.startsWith("/dashboard/tenant") && role !== "TENANT") {
      return { type: "redirect", destination: getDashboardPath(role) };
    }
  }

  return { type: "next" };
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;

  const action = await resolveProxyAction({
    pathname,
    accessToken,
    jwtSecret: process.env.JWT_ACCESS_SECRET,
  });

  if (action.type === "redirect") {
    const response = NextResponse.redirect(
      new URL(action.destination, request.url),
    );
    if (action.clearCookies) {
      clearSessionCookies(response);
    }
    return response;
  }

  const response = NextResponse.next();
  if (action.clearCookies) {
    clearSessionCookies(response);
  }
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
