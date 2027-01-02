"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthInput, AuthToast, PasswordInput } from "@/components/auth/FormControls";
import { GuestOnlyGuard } from "@/components/auth/GuestOnlyGuard";
import { authService } from "@/services/authService";

function isValidIdentifier(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true;
  const compact = trimmed.replace(/[\s\-().]/g, "");
  if (compact.startsWith("+") && !compact.startsWith("+91")) return false;
  let local = compact;
  if (compact.startsWith("+91")) local = compact.slice(3);
  else if (compact.startsWith("91") && compact.length === 12) local = compact.slice(2);
  else if (compact.startsWith("0") && compact.length === 11) local = compact.slice(1);
  return /^[6-9]\d{9}$/.test(local);
}

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "info" | "error" } | null>(null);

  function showToast(message: string, type: "info" | "error" = "info") {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3200);
  }

  function validate() {
    const nextErrors: { identifier?: string; password?: string } = {};
    const trimmed = identifier.trim();

    if (!trimmed) {
      nextErrors.identifier = "Please enter your email or phone number.";
    } else if (!isValidIdentifier(trimmed)) {
      nextErrors.identifier = "Enter a valid email address or 10-digit Indian phone number.";
    }

    if (!password) {
      nextErrors.password = "Please enter your password.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    const result = await authService.login({ identifier: identifier.trim(), password, rememberMe });
    setLoading(false);

    if (!result.ok) {
      setServerError(result.message);
      showToast(result.message, "error");
      return;
    }

    showToast(result.message, "info");
    router.replace("/");
  }

  return (
    <GuestOnlyGuard>
    <AuthShell title="Welcome Back!" subtitle="Sign in to access your VK Publications library.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="auth-banner-error" role="alert">
            {serverError}
          </div>
        )}

        <AuthInput
          label="Email or Phone Number"
          type="text"
          name="identifier"
          autoComplete="username"
          placeholder="you@example.com or +91 98765 43210"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          error={errors.identifier}
          required
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          required
        />

        <div className="auth-row-between">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me for 30 days</span>
          </label>
        </div>

        <button className="auth-submit-btn" type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="spin" size={16} />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight size={16} />
            </>
          )}
        </button>

        <p className="auth-footer-text">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="auth-link">
            Create one
          </Link>
        </p>
      </form>
      {toast && <AuthToast message={toast.message} type={toast.type} />}
    </AuthShell>
    </GuestOnlyGuard>
  );
}
