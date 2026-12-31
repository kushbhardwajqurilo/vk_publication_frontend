"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthDivider, AuthInput, AuthToast, GoogleAuthButton, PasswordInput } from "@/components/auth/FormControls";
import { authService } from "@/services/authService";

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
      nextErrors.identifier = "Please enter your email or mobile number.";
    } else {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
      const isMobile = /^[6-9]\d{9}$/.test(trimmed.replace(/^\+91\s?/, ""));
      if (!isEmail && !isMobile) {
        nextErrors.identifier = "Enter a valid email address or 10-digit mobile number.";
      }
    }

    if (!password) {
      nextErrors.password = "Please enter your password.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
    router.push("/");
  }

  return (
    <AuthShell title="Welcome Back!" subtitle="Sign in to access your PageTurn library.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="auth-banner-error" role="alert">
            {serverError}
          </div>
        )}

        <AuthInput
          label="Email or Mobile Number"
          type="text"
          autoComplete="username"
          placeholder="you@example.com or 9876543210"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          error={errors.identifier}
        />

        <PasswordInput
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <div className="auth-row">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <Link href="/forgot-password" className="auth-link">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="primary-button full-button" disabled={loading}>
          {loading ? <Loader2 size={17} className="spin" /> : null}
          <span>{loading ? "Signing in..." : "Login"}</span>
          {!loading && <ArrowRight size={17} />}
        </button>

        <AuthDivider />

        <GoogleAuthButton
          label="Continue with Google"
          onClick={() => showToast("Google sign-in requires OAuth configuration.", "info")}
        />

        <p className="auth-switch">
          New to VK Publications? <Link href="/signup">Create an account</Link>
        </p>
      </form>

      {toast && <AuthToast message={toast.message} type={toast.type} />}
    </AuthShell>
  );
}
