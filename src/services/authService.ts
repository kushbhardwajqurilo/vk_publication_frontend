export interface LoginPayload {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
}

export interface ForgotPasswordPayload {
  identifier: string;
}

export interface AuthResponse {
  ok: boolean;
  message: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

async function postAuth<T>(endpoint: string, payload: T): Promise<AuthResponse> {
  if (!API_BASE) {
    return {
      ok: false,
      message: "Authentication service is not connected yet. Connect your Node.js/Express API via NEXT_PUBLIC_API_URL."
    };
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload)
    });

    const data = (await response.json().catch(() => ({}))) as { message?: string };

    if (!response.ok) {
      return {
        ok: false,
        message: data.message || "Request failed. Please check your details and try again."
      };
    }

    return {
      ok: true,
      message: data.message || "Success."
    };
  } catch {
    return {
      ok: false,
      message: "Unable to reach the authentication server. Please try again shortly."
    };
  }
}

export interface CurrentUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
}

export const authService = {
  login: (payload: LoginPayload) => postAuth("/api/auth/login", payload),
  signup: (payload: SignupPayload) => postAuth("/api/auth/signup", payload),
  requestPasswordReset: (payload: ForgotPasswordPayload) =>
    postAuth("/api/auth/forgot-password", payload),
  logout: () => postAuth("/api/auth/logout", {}),
  async getMe(): Promise<CurrentUser | null> {
    if (!API_BASE) return null;
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        method: "GET",
        credentials: "include"
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { ok?: boolean; user?: CurrentUser };
      return data.user ?? null;
    } catch {
      return null;
    }
  },
  async checkSessionStatus(): Promise<"authenticated" | "unauthenticated" | "error"> {
    if (!API_BASE) return "error";
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        method: "GET",
        credentials: "include"
      });
      if (res.status === 401) return "unauthenticated";
      if (!res.ok) return "error";
      const data = (await res.json()) as { ok?: boolean; user?: CurrentUser };
      return data.user ? "authenticated" : "unauthenticated";
    } catch {
      return "error";
    }
  }
};
