import { NextResponse } from "next/server";
import type { ApiResponse, RegisterPayload } from "@/interfaces";
import {
  BACKEND_API_URL,
  buildAuthSuccessResponse,
  extractAuthTokens,
  parseJsonSafe,
} from "@/lib/bff-auth";

const ALLOWED_REGISTER_ROLES = new Set(["TENANT", "OWNER"]);

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | (Partial<RegisterPayload> & { role?: string })
      | null;

    if (!body?.fullName || !body.email || !body.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Full name, email, and password are required.",
          data: null,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const requestedRole = (body.role ?? "TENANT").toUpperCase();
    if (!ALLOWED_REGISTER_ROLES.has(requestedRole)) {
      return NextResponse.json(
        {
          success: false,
          message: "Registration is only allowed for TENANT or OWNER roles.",
          data: null,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const upstreamRes = await fetch(`${BACKEND_API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: body.fullName,
        email: body.email,
        password: body.password,
        phone: body.phone,
        role: requestedRole,
      }),
      cache: "no-store",
    });

    const payload = await parseJsonSafe<ApiResponse<unknown>>(upstreamRes);

    if (!upstreamRes.ok || !payload?.success) {
      return NextResponse.json(
        payload ?? {
          success: false,
          message: "Registration failed.",
          data: null,
        },
        {
          status: upstreamRes.status || 400,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    let { accessToken, refreshToken, user } = extractAuthTokens(payload.data);

    // Backend /auth/register may return the created user without issuing tokens yet.
    if (!accessToken) {
      const loginRes = await fetch(`${BACKEND_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: body.email,
          password: body.password,
        }),
        cache: "no-store",
      });
      const loginPayload = await parseJsonSafe<ApiResponse<unknown>>(loginRes);
      if (loginRes.ok && loginPayload?.success) {
        const loginTokens = extractAuthTokens(loginPayload.data);
        accessToken = loginTokens.accessToken;
        refreshToken = loginTokens.refreshToken;
        user = user ?? loginTokens.user;
      }
    }

    if (!accessToken || !user) {
      return NextResponse.json(
        {
          success: true,
          message: payload.message || "User registered successfully",
          data: user ? { user } : null,
        },
        {
          status: upstreamRes.status === 201 ? 201 : 200,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    return buildAuthSuccessResponse(
      payload.message || "User registered successfully",
      user,
      { accessToken, refreshToken },
      upstreamRes.status === 201 ? 201 : 200,
    );
  } catch (error) {
    console.error("Auth register error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to complete registration right now.",
        data: null,
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
