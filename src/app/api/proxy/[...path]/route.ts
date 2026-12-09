import { type NextRequest, NextResponse } from "next/server";
import type { ApiResponse } from "@/interfaces";
import { BACKEND_API_URL, parseJsonSafe } from "@/lib/bff-auth";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  setSessionCookies,
} from "@/lib/session";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function tryRefreshToken(refreshToken: string): Promise<string | null> {
  try {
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
    const json =
      await parseJsonSafe<ApiResponse<{ accessToken?: string }>>(res);
    return json?.success && json.data?.accessToken
      ? json.data.accessToken
      : null;
  } catch {
    return null;
  }
}

async function handleProxyRequest(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { path } = await context.params;

  if (
    !Array.isArray(path) ||
    path.length === 0 ||
    path.some((segment) => segment === "." || segment === ".." || !segment)
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid proxy path.", data: null },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const encodedPath = path
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const targetUrl = `${BACKEND_API_URL}/${encodedPath}${request.nextUrl.search}`;

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined;

  const forwardRequest = async (token?: string) => {
    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) {
      headers.set("content-type", contentType);
    }
    const accept = request.headers.get("accept");
    headers.set("accept", accept || "application/json");

    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    return fetch(targetUrl, {
      method,
      headers,
      body: bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
      cache: "no-store",
    });
  };

  try {
    let upstreamRes = await forwardRequest(accessToken);
    let refreshedAccessToken: string | null = null;

    if (upstreamRes.status === 401 && refreshToken) {
      refreshedAccessToken = await tryRefreshToken(refreshToken);
      if (refreshedAccessToken) {
        upstreamRes = await forwardRequest(refreshedAccessToken);
      }
    }

    const responseBuffer = await upstreamRes.arrayBuffer();
    const responseHeaders = new Headers();
    const upstreamContentType = upstreamRes.headers.get("content-type");
    if (upstreamContentType) {
      responseHeaders.set("content-type", upstreamContentType);
    }
    responseHeaders.set("Cache-Control", "no-store");

    const response = new NextResponse(responseBuffer, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });

    if (refreshedAccessToken) {
      setSessionCookies(response, { accessToken: refreshedAccessToken });
    }

    return response;
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to reach backend service.",
        data: null,
      },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return handleProxyRequest(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return handleProxyRequest(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return handleProxyRequest(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return handleProxyRequest(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return handleProxyRequest(request, context);
}
