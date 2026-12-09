import { NextResponse } from "next/server";
import type { ApiResponse, AuthResponseData, User } from "@/interfaces";
import { setSessionCookies } from "./session";

export const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://b7-a6.vercel.app/api";

interface BackendAuthData {
  accessToken?: string;
  token?: string;
  refreshToken?: string;
  user?: User;
}

export async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function extractAuthTokens(data: unknown): {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
} {
  if (!data || typeof data !== "object") {
    return { accessToken: null, refreshToken: null, user: null };
  }

  const record = data as BackendAuthData & Partial<User>;
  const accessToken =
    typeof record.accessToken === "string"
      ? record.accessToken
      : typeof record.token === "string"
        ? record.token
        : null;
  const refreshToken =
    typeof record.refreshToken === "string" ? record.refreshToken : null;

  let user: User | null = null;
  if (record.user && typeof record.user === "object") {
    user = record.user;
  } else if (
    typeof record.id === "string" &&
    typeof record.email === "string"
  ) {
    user = record as User;
  }

  return { accessToken, refreshToken, user };
}

export function buildAuthSuccessResponse(
  message: string,
  user: User,
  tokens: { accessToken: string; refreshToken?: string | null },
  status = 200,
): NextResponse<ApiResponse<AuthResponseData>> {
  const response = NextResponse.json<ApiResponse<AuthResponseData>>(
    {
      success: true,
      message,
      data: { user },
    },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    },
  );
  setSessionCookies(response, tokens);
  return response;
}
