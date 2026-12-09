import { NextResponse } from "next/server";
import type { ApiResponse, LoginPayload } from "@/interfaces";
import {
  BACKEND_API_URL,
  buildAuthSuccessResponse,
  extractAuthTokens,
  parseJsonSafe,
} from "@/lib/bff-auth";

export async function POST(request: Request) {
  try {
    const body = (await request
      .json()
      .catch(() => null)) as Partial<LoginPayload> | null;

    if (!body?.email || !body.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
          data: null,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const upstreamRes = await fetch(`${BACKEND_API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: body.email,
        password: body.password,
      }),
      cache: "no-store",
    });

    const payload = await parseJsonSafe<ApiResponse<unknown>>(upstreamRes);

    if (!upstreamRes.ok || !payload?.success) {
      return NextResponse.json(
        payload ?? {
          success: false,
          message: "Invalid email or password.",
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
      payload.message || "User logged in successfully",
      user,
      { accessToken, refreshToken },
      200,
    );
  } catch (error) {
    console.error("Auth login error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to sign in right now.",
        data: null,
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
