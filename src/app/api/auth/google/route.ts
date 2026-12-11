import { NextResponse } from "next/server";
import type { ApiResponse, GoogleAuthPayload } from "@/interfaces";
import {
  BACKEND_API_URL,
  buildAuthSuccessResponse,
  extractAuthTokens,
  parseJsonSafe,
} from "@/lib/bff-auth";

const ALLOWED_GOOGLE_ROLES = new Set(["TENANT", "OWNER"]);

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | (Partial<GoogleAuthPayload> & {
          credential?: string;
          accessToken?: string;
          role?: string;
        })
      | null;

    const idToken = body?.idToken || body?.credential;
    const accessTokenInput = body?.accessToken;
    if (!idToken && !accessTokenInput) {
      return NextResponse.json(
        {
          success: false,
          message: "Google authentication token is required.",
          data: null,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const requestedRole = (body?.role ?? "TENANT").toUpperCase();
    if (!ALLOWED_GOOGLE_ROLES.has(requestedRole)) {
      return NextResponse.json(
        {
          success: false,
          message: "Google sign-in only allows TENANT or OWNER roles.",
          data: null,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const upstreamRes = await fetch(`${BACKEND_API_URL}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(idToken ? { idToken } : {}),
        ...(accessTokenInput ? { accessToken: accessTokenInput } : {}),
        role: requestedRole,
      }),
      cache: "no-store",
    });

    const payload = await parseJsonSafe<ApiResponse<unknown>>(upstreamRes);

    if (!upstreamRes.ok || !payload?.success) {
      return NextResponse.json(
        payload ?? {
          success: false,
          message: "Google authentication failed.",
          data: null,
        },
        {
          status: upstreamRes.status || 401,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    const { accessToken, refreshToken, user } = extractAuthTokens(payload.data);
    if (!accessToken || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication service returned an incomplete session.",
          data: null,
        },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    return buildAuthSuccessResponse(
      payload.message || "Google authentication successful",
      user,
      { accessToken, refreshToken },
      200,
    );
  } catch (error) {
    console.error("Google auth error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to authenticate with Google right now.",
        data: null,
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
