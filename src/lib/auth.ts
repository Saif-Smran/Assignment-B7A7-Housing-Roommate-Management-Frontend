import type { Role } from "@/interfaces";

export function getDashboardPath(role?: Role | string | null): string {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/dashboard/admin";
    case "OWNER":
      return "/dashboard/owner";
    default:
      return "/dashboard/tenant";
  }
}

/**
 * Allows only single-leading-slash relative paths so redirect parameters
 * cannot be abused for open redirects (e.g. //evil.com or https://evil.com).
 */
export function sanitizeRedirectPath(redirect?: string | null): string | null {
  if (!redirect || typeof redirect !== "string") return null;
  const trimmed = redirect.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return null;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (
      parsed.origin !== "http://localhost" ||
      !parsed.pathname.startsWith("/")
    ) {
      return null;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/**
 * Legacy compatibility stub — session tokens now live strictly in HttpOnly cookies.
 * Components should migrate to `useAuth()` during Wave 2.
 */
export function isAuthenticated(): boolean {
  return false;
}

/**
 * Legacy compatibility stub — does not store tokens or set client-writable cookies.
 */
export function setAuthToken(_token: string, _user?: unknown): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("auth-state-changed"));
}

/**
 * Legacy compatibility stub — tokens are never readable by client JS.
 */
export function getAuthToken(): string | null {
  return null;
}

/**
 * Legacy compatibility stub — user profile is fetched via /api/auth/me in AuthProvider.
 */
export function getStoredUser<T = unknown>(): T | null {
  return null;
}

/**
 * Clears any legacy browser storage keys and notifies listeners.
 * Server-side HttpOnly cookies and legacy cookies are cleared by POST /api/auth/logout.
 */
export function logoutUser(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem("token");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("authToken");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("auth-state-changed"));
}
