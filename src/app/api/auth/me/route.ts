import { type NextRequest, NextResponse } from "next/server";
import type { ApiResponse, User } from "@/interfaces";
import { BACKEND_API_URL, parseJsonSafe } from "@/lib/bff-auth";
import {
  ACCESS_TOKEN_COOKIE,
  clearSessionCookies,
  REFRESH_TOKEN_COOKIE,
  setSessionCookies,
} from "@/lib/session";

async function fetchCurrentUser(accessToken: string) {
  return fetch(`${BACKEND_API_URL}/users/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
}

async function refreshAccessToken(
  refreshToken: string,
): Promise<string | null> {
  const res = await fetch(`${BACKEND_API_URL}/auth/refresh-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${refreshToken}`,
    },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  });

  if (!res.ok) return null;
  const json = await parseJsonSafe<ApiResponse<{ accessToken?: string }>>(res);
  if (!json?.success || !json.data?.accessToken) return null;
  return json.data.accessToken;
}

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

    if (!accessToken && !refreshToken) {
      return NextResponse.json(
        { success: false, message: "Unauthorized", data: null },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (accessToken) {
      const meRes = await fetchCurrentUser(accessToken);
      const meJson = await parseJsonSafe<ApiResponse<User>>(meRes);

      if (meRes.ok && meJson?.success && meJson.data) {
        return NextResponse.json(
          {
            success: true,
            message: meJson.message || "Profile loaded",
            data: meJson.data,
          },
          { status: 200, headers: { "Cache-Control": "no-store" } },
        );
      }

      if (meRes.status !== 401) {
        return NextResponse.json(
          meJson ?? {
            success: false,
            message: "Failed to load user profile.",
            data: null,
          },
          {
            status: meRes.status || 500,
            headers: { "Cache-Control": "no-store" },
          },
        );
      }
    }

    if (refreshToken) {
      const refreshedToken = await refreshAccessToken(refreshToken);
      if (refreshedToken) {
        const retryRes = await fetchCurrentUser(refreshedToken);
        const retryJson = await parseJsonSafe<ApiResponse<User>>(retryRes);

        if (retryRes.ok && retryJson?.success && retryJson.data) {
          const response = NextResponse.json(
            {
              success: true,
              message: retryJson.message || "Profile loaded",
              data: retryJson.data,
            },
            { status: 200, headers: { "Cache-Control": "no-store" } },
          );
          setSessionCookies(response, { accessToken: refreshedToken });
          return response;
        }
      }
    }

    const unauthorized = NextResponse.json(
      { success: false, message: "Session expired or invalid.", data: null },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
    clearSessionCookies(unauthorized);
    return unauthorized;
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify session.",
        data: null,
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
