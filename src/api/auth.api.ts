import type {
  ApiResponse,
  AuthResponseData,
  GoogleAuthPayload,
  LoginPayload,
  RegisterPayload,
  Role,
  User,
} from "@/interfaces";
import { fetchApi } from "./client";

async function callBffAuth<T>(
  path: string,
  init: RequestInit,
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(path, {
      ...init,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(init.headers as Record<string, string> | undefined),
      },
    });
    const data = (await response.json()) as ApiResponse<T>;
    return {
      ...data,
      statusCode: data.statusCode ?? response.status,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Authentication request failed",
      data: null as unknown as T,
      statusCode: 500,
    };
  }
}

export async function demoLogin(
  role: Role,
): Promise<ApiResponse<AuthResponseData>> {
  return callBffAuth<AuthResponseData>("/api/demo-login", {
    method: "POST",
    body: JSON.stringify({ role }),
  });
}

// User Login API (BFF HttpOnly session)
export async function loginUser(
  payload: LoginPayload,
): Promise<ApiResponse<AuthResponseData>> {
  return callBffAuth<AuthResponseData>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// User Registration API (BFF HttpOnly session)
export async function registerUser(
  payload: RegisterPayload,
): Promise<ApiResponse<AuthResponseData>> {
  return callBffAuth<AuthResponseData>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Google Authentication API (BFF HttpOnly session)
export async function googleAuth(
  payload: GoogleAuthPayload,
): Promise<ApiResponse<AuthResponseData>> {
  return callBffAuth<AuthResponseData>("/api/auth/google", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Logout BFF session
export async function logoutSession(): Promise<ApiResponse<null>> {
  return callBffAuth<null>("/api/auth/logout", {
    method: "POST",
  });
}

// Get authenticated user via BFF session
export async function getSessionMe(): Promise<ApiResponse<User>> {
  return callBffAuth<User>("/api/auth/me", {
    method: "GET",
  });
}

// Forgot Password API
export async function requestPasswordReset(
  email: string,
): Promise<ApiResponse<{ message: string }>> {
  return fetchApi<{ message: string }>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
