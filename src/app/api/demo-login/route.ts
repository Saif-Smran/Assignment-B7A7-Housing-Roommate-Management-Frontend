import { NextResponse } from "next/server";
import type { ApiResponse, Role } from "@/interfaces";
import {
  BACKEND_API_URL,
  buildAuthSuccessResponse,
  extractAuthTokens,
  parseJsonSafe,
} from "@/lib/bff-auth";
import {
  checkRateLimit,
  DEMO_LOGIN_RATE_LIMIT,
  getClientIp,
} from "@/lib/rate-limit";

const credentials: Record<Role, { email: string; password: string }> = {
  TENANT: {
    email: process.env.TESTER_TENANT_EMAIL || "testertenant@example.com",
    password: process.env.TESTER_TENANT_PASSWORD || "testertenant@1234",
  },
  OWNER: {
    email: process.env.TESTER_OWNER_EMAIL || "testerowner@example.com",
    password: process.env.TESTER_OWNER_PASSWORD || "testerowner@1234",
  },
  ADMIN: {
    email: process.env.TESTER_ADMIN_EMAIL || "testeradmin@example.com",
    password: process.env.TESTER_ADMIN_PASSWORD || "testeradmin@1234",
  },
};

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rate = checkRateLimit(
      `demo-login:${clientIp}`,
      DEMO_LOGIN_RATE_LIMIT.limit,
      DEMO_LOGIN_RATE_LIMIT.windowMs,
    );

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many demo login attempts. Please try again shortly.",
          data: null,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        },
      );
    }

    const body = (await request.json().catch(() => null)) as {
      role?: string;
    } | null;
    const normalizedRole = body?.role?.toUpperCase() as Role | undefined;
    const account = normalizedRole ? credentials[normalizedRole] : undefined;

    if (!account?.email || !account.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Demo account role is invalid or not configured.",
          data: null,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const upstreamRes = await fetch(`${BACKEND_API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: account.email,
        password: account.password,
      }),
      cache: "no-store",
    });

    const payload = await parseJsonSafe<ApiResponse<unknown>>(upstreamRes);

    if (!upstreamRes.ok || !payload?.success) {
      return NextResponse.json(
        {
          success: false,
          message: payload?.message || "Demo login failed.",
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
      payload.message || "Demo login successful.",
      user,
      { accessToken, refreshToken },
      200,
    );
  } catch (error) {
    console.error("Demo login error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to sign in with demo account right now.",
        data: null,
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
