import type { ApiResponse, PaginatedData } from "@/interfaces";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://b7-a6.vercel.app/api";

const API_CACHE_SECONDS = 60;

export interface ApiFieldError {
  field?: string;
  message: string;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly errors?: ApiFieldError[];

  constructor(message: string, statusCode = 500, errors?: ApiFieldError[]) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export type ApiRequestInit = RequestInit & {
  throwOnError?: boolean;
  next?: {
    revalidate?: number;
    tags?: string[];
  };
};

export function normalizePaginatedResponse<T>(
  response: ApiResponse<PaginatedData<T> | T[]>,
): ApiResponse<PaginatedData<T>> {
  if (Array.isArray(response.data)) {
    return {
      ...response,
      data: {
        items: response.data,
        pagination: {
          page: 1,
          limit: response.data.length,
          total: response.data.length,
          pages: 1,
        },
      },
    };
  }
  return response as ApiResponse<PaginatedData<T>>;
}

function buildTargetUrl(endpoint: string): string {
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  if (typeof window !== "undefined") {
    return `/api/proxy${normalizedEndpoint}`;
  }

  return `${API_BASE_URL}${normalizedEndpoint}`;
}

async function parseApiPayload<T>(res: Response): Promise<ApiResponse<T>> {
  const text = await res.text();
  if (!text) {
    return {
      success: res.ok,
      message: res.ok ? "OK" : res.statusText || "Request failed",
      data: null as unknown as T,
      statusCode: res.status,
    };
  }

  try {
    const parsed = JSON.parse(text) as Partial<ApiResponse<T>>;
    const success =
      typeof parsed.success === "boolean" ? parsed.success && res.ok : res.ok;
    return {
      success,
      message:
        parsed.message || (res.ok ? "OK" : res.statusText || "Request failed"),
      data: (parsed.data ?? null) as T,
      errors: parsed.errors,
      statusCode: parsed.statusCode ?? res.status,
    };
  } catch {
    return {
      success: false,
      message: res.statusText || "Invalid response from server",
      data: null as unknown as T,
      statusCode: res.status,
    };
  }
}

export async function fetchApi<T>(
  endpoint: string,
  options: ApiRequestInit = {},
  token?: string,
): Promise<ApiResponse<T>> {
  const { throwOnError, next, ...fetchOptions } = options;
  const isBrowser = typeof window !== "undefined";
  const url = buildTargetUrl(endpoint);
  const method = (fetchOptions.method || "GET").toUpperCase();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string> | undefined),
  };

  if (!isBrowser && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const requestInit: ApiRequestInit = {
    ...fetchOptions,
    method,
    headers,
  };

  if (isBrowser) {
    requestInit.credentials = "include";
    requestInit.cache = "no-store";
  } else if (token || method !== "GET" || fetchOptions.cache === "no-store") {
    requestInit.cache = "no-store";
  } else {
    requestInit.next = {
      ...next,
      revalidate: next?.revalidate ?? API_CACHE_SECONDS,
    };
  }

  try {
    const res = await fetch(url, requestInit);
    const apiResponse = await parseApiPayload<T>(res);

    if (throwOnError && (!res.ok || !apiResponse.success)) {
      throw new ApiError(
        apiResponse.message || "Request failed",
        apiResponse.statusCode ?? res.status,
        apiResponse.errors,
      );
    }

    return apiResponse;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";

    if (throwOnError) {
      throw new ApiError(message, 500);
    }

    console.error(`API request error on ${endpoint}:`, error);
    return {
      success: false,
      message,
      data: null as unknown as T,
      statusCode: 500,
    };
  }
}

export async function fetchApiOrThrow<T>(
  endpoint: string,
  options: ApiRequestInit = {},
  token?: string,
): Promise<ApiResponse<T>> {
  return fetchApi<T>(endpoint, { ...options, throwOnError: true }, token);
}

export async function uploadFormData<T>(
  endpoint: string,
  formData: FormData,
  token?: string,
): Promise<ApiResponse<T>> {
  const isBrowser = typeof window !== "undefined";
  const url = buildTargetUrl(endpoint);
  const headers: Record<string, string> = {};

  if (!isBrowser && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: formData,
      credentials: isBrowser ? "include" : undefined,
      cache: "no-store",
    });

    return await parseApiPayload<T>(res);
  } catch (error) {
    console.error(`Upload error on ${endpoint}:`, error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "File upload failed",
      data: null as unknown as T,
      statusCode: 500,
    };
  }
}
