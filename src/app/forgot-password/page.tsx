"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthInput, AuthToast } from "@/components/auth/FormControls";
import { GuestOnlyGuard } from "@/components/auth/GuestOnlyGuard";
import { authService } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "info" | "error" } | null>(null);

  function showToast(message: string, type: "info" | "error" = "info") {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3200);
  }

  function validate() {
    const trimmed = identifier.trim();
    if (!trimmed) {
      setError("Please enter your email or mobile number.");
      return false;
    }
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const isMobile = /^[6-9]\d{9}$/.test(trimmed.replace(/^\+91\s?/, ""));
    if (!isEmail && !isMobile) {
      setError("Enter a valid email address or 10-digit mobile number.");
      return false;
    }
    setError("");
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    const result = await authService.requestPasswordReset({ identifier: identifier.trim() });
    setLoading(false);

    if (!result.ok) {
      setServerError(result.message);
      showToast(result.message, "error");
      return;
    }

    setSubmitted(true);
    showToast(result.message, "info");
  }

  return (
    <GuestOnlyGuard>
    <AuthShell
      title="Reset Password"
      subtitle="Enter your registered email or mobile number to receive reset instructions."
    >
      {submitted ? (
        <div className="auth-success-box">
          <CheckCircle2 size={36} className="auth-success-icon" />
          <h2>Request Received</h2>
          <p>
            If an account matches <strong>{identifier}</strong>, reset instructions will be delivered once the backend service is connected.
          </p>
          <Link href="/login" className="primary-button full-button">
            <ArrowLeft size={16} /> Back to Login
          </Link>
        </div>
      ) : (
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
            error={error}
          />

          <button type="submit" className="primary-button full-button" disabled={loading}>
            {loading ? <Loader2 size={17} className="spin" /> : null}
            <span>{loading ? "Sending..." : "Send Reset Link / OTP"}</span>
            {!loading && <ArrowRight size={17} />}
          </button>

          <p className="auth-switch">
            <Link href="/login" className="auth-back-link">
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </p>
        </form>
      )}

      {toast && <AuthToast message={toast.message} type={toast.type} />}
    </AuthShell>
    </GuestOnlyGuard>
  );
}
