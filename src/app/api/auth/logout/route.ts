import { type NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/lib/bff-auth";
import {
  ACCESS_TOKEN_COOKIE,
  clearSessionCookies,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/session";

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (accessToken || refreshToken) {
    try {
      const headers: Record<string, string> = {};
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }
      if (refreshToken) {
        headers.Cookie = `refreshToken=${refreshToken}`;
      }
      await fetch(`${BACKEND_API_URL}/auth/logout`, {
        method: "POST",
        headers,
        cache: "no-store",
      });
    } catch {
      // Clear local session cookies even if upstream logout fails.
    }
  }

  const response = NextResponse.json(
    {
      success: true,
      message: "Logged out successfully.",
      data: null,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
  clearSessionCookies(response);
  return response;
}
