export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  message?: string;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  if (!API_BASE) {
    return {
      ok: false,
      message:
        "Backend API is not configured. Set NEXT_PUBLIC_API_URL in .env.local.",
    };
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(options.headers ?? {}),
      },
    });

    const json = (await response.json().catch(() => ({}))) as T & {
      message?: string;
    };
    console.log("json", json);
    if (!response.ok) {
      return {
        ok: false,
        message: json.message || "Request failed. Please try again.",
      };
    }

    return {
      ok: true,
      data: json,
      message: json.message,
    };
  } catch {
    return {
      ok: false,
      message:
        "Unable to reach the backend server. Please ensure it is running.",
    };
  }
}
