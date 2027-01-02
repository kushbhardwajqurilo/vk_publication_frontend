"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthInput, AuthToast, PasswordInput } from "@/components/auth/FormControls";
import { GuestOnlyGuard } from "@/components/auth/GuestOnlyGuard";
import { authService } from "@/services/authService";

function normalizeIndianMobileInput(raw: string): string | null {
  const compact = raw.trim().replace(/[\s\-().]/g, "");
  if (compact.startsWith("+") && !compact.startsWith("+91")) return null;
  let local = compact;
  if (compact.startsWith("+91")) local = compact.slice(3);
  else if (compact.startsWith("91") && compact.length === 12) local = compact.slice(2);
  else if (compact.startsWith("0") && compact.length === 11) local = compact.slice(1);
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "info" | "error" } | null>(null);

  const passwordStrength = useMemo(() => {
    if (!password) return { label: "", level: 0 };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
    const labels = ["Weak", "Fair", "Strong"];
    return { label: labels[Math.max(0, score - 1)] || "Weak", level: score || 1 };
  }, [password]);

  function showToast(message: string, type: "info" | "error" = "info") {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3200);
  }

  function validate() {
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = "Full name must be at least 2 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!normalizeIndianMobileInput(mobile)) {
      nextErrors.mobile = "Enter a valid 10-digit Indian mobile number (default +91).";
    }
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setServerError("");
    if (!validate()) return;

    const normalizedMobile = normalizeIndianMobileInput(mobile)!;
    setLoading(true);
    const result = await authService.signup({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      mobile: normalizedMobile,
      password
    });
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
    <AuthShell title="Create Account" subtitle="Join VK Publications to build your digital library.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="auth-banner-error" role="alert">
            {serverError}
          </div>
        )}

        <AuthInput
          label="Full Name"
          type="text"
          name="fullName"
          autoComplete="name"
          placeholder="Aarav Sharma"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          required
        />

        <AuthInput
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />

        <AuthInput
          label="Phone Number (+91)"
          type="tel"
          name="mobile"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          error={errors.mobile}
          required
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          required
        />

        {password && (
          <div className="password-strength" aria-live="polite">
            <div className="strength-bars">
              <span className={passwordStrength.level >= 1 ? "active" : ""} />
              <span className={passwordStrength.level >= 2 ? "active" : ""} />
              <span className={passwordStrength.level >= 3 ? "active" : ""} />
            </div>
            <span className="strength-label">Strength: {passwordStrength.label}</span>
          </div>
        )}

        <button className="auth-submit-btn" type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="spin" size={16} />
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight size={16} />
            </>
          )}
        </button>

        <p className="auth-footer-text">
          Already have an account?{" "}
          <Link href="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </form>
      {toast && <AuthToast message={toast.message} type={toast.type} />}
    </AuthShell>
    </GuestOnlyGuard>
  );
}
