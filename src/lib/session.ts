import type { NextResponse } from "next/server";
import type { Role } from "@/interfaces";

export const ACCESS_TOKEN_COOKIE = "um_access_token";
export const REFRESH_TOKEN_COOKIE = "um_refresh_token";
export const LEGACY_AUTH_COOKIES = [
  "accessToken",
  "token",
  "authToken",
  "role",
] as const;

const VALID_ROLES = new Set<Role>(["TENANT", "OWNER", "ADMIN"]);
const DEFAULT_ACCESS_MAX_AGE = 60 * 60 * 24;
const DEFAULT_REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

export interface SessionJwtPayload {
  id: string;
  email: string;
  role: Role;
  exp?: number;
  iat?: number;
}

function base64UrlToUint8Array(input: string): Uint8Array | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function decodeBase64UrlJson(segment: string): Record<string, unknown> | null {
  const bytes = base64UrlToUint8Array(segment);
  if (!bytes) return null;

  try {
    const text = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function normalizeRole(rawRole: unknown): Role | null {
  if (typeof rawRole !== "string") return null;
  const upper = rawRole.toUpperCase();
  if (VALID_ROLES.has(upper as Role)) {
    return upper as Role;
  }
  return null;
}

/**
 * Decodes a JWT payload and checks expiration against current epoch seconds.
 * Returns null if malformed, missing a valid role, or expired.
 */
export function decodeJwtPayload(
  token?: string | null,
): SessionJwtPayload | null {
  if (!token || typeof token !== "string") return null;
  const trimmed = token.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(".");
  if (parts.length < 2) return null;

  const parsed = decodeBase64UrlJson(parts[1]);
  if (!parsed) return null;

  const exp = typeof parsed.exp === "number" ? parsed.exp : undefined;
  if (typeof exp !== "number" || exp <= Math.floor(Date.now() / 1000)) {
    return null;
  }

  const nestedUser =
    parsed.user && typeof parsed.user === "object"
      ? (parsed.user as Record<string, unknown>)
      : undefined;

  const role = normalizeRole(parsed.role ?? nestedUser?.role);
  if (!role) return null;

  const rawId = parsed.id ?? parsed.sub ?? nestedUser?.id ?? "";
  const rawEmail = parsed.email ?? nestedUser?.email ?? "";

  return {
    id: typeof rawId === "string" ? rawId : String(rawId),
    email: typeof rawEmail === "string" ? rawEmail : String(rawEmail),
    role,
    exp,
    iat: typeof parsed.iat === "number" ? parsed.iat : undefined,
  };
}

/**
 * Verifies an HS256 JWT signature using Web Crypto API (Node & Edge compatible)
 * and validates payload expiration + role.
 */
export async function verifyJwtHs256(
  token: string,
  secret: string,
): Promise<SessionJwtPayload | null> {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;

  const parts = token.trim().split(".");
  if (parts.length !== 3) return null;

  const header = decodeBase64UrlJson(parts[0]);
  if (!header || header.alg !== "HS256") return null;

  const signatureBytes = base64UrlToUint8Array(parts[2]);
  if (!signatureBytes) return null;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const signedData = encoder.encode(`${parts[0]}.${parts[1]}`);
    const signatureCopy = new Uint8Array(signatureBytes);
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureCopy,
      signedData,
    );
    return isValid ? payload : null;
  } catch {
    return null;
  }
}

/**
 * Validates a session access token. Uses HS256 verification when secret is provided,
 * otherwise falls back to structural & expiration checks.
 */
export async function verifySessionToken(
  token?: string | null,
  secret = process.env.JWT_ACCESS_SECRET,
): Promise<SessionJwtPayload | null> {
  if (!token) return null;
  if (secret && secret.trim().length > 0) {
    return verifyJwtHs256(token, secret.trim());
  }
  return decodeJwtPayload(token);
}

function getTokenMaxAge(token: string, fallbackSeconds: number): number {
  const payload = decodeJwtPayload(token);
  if (payload?.exp) {
    const remaining = Math.floor(payload.exp - Date.now() / 1000);
    if (remaining > 0) return remaining;
  }
  return fallbackSeconds;
}

export function setSessionCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken?: string | null },
): void {
  const isProd = process.env.NODE_ENV === "production";

  response.cookies.set(ACCESS_TOKEN_COOKIE, tokens.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isProd,
    maxAge: getTokenMaxAge(tokens.accessToken, DEFAULT_ACCESS_MAX_AGE),
  });

  if (tokens.refreshToken) {
    response.cookies.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: isProd,
      maxAge: getTokenMaxAge(tokens.refreshToken, DEFAULT_REFRESH_MAX_AGE),
    });
  }
}

export function clearSessionCookies(response: NextResponse): void {
  const isProd = process.env.NODE_ENV === "production";

  response.cookies.set(ACCESS_TOKEN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isProd,
    maxAge: 0,
  });

  response.cookies.set(REFRESH_TOKEN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isProd,
    maxAge: 0,
  });

  for (const cookieName of LEGACY_AUTH_COOKIES) {
    response.cookies.set(cookieName, "", {
      path: "/",
      maxAge: 0,
    });
  }
}
