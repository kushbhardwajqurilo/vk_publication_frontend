"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthDivider, AuthInput, AuthToast, GoogleAuthButton, PasswordInput } from "@/components/auth/FormControls";
import { authService } from "@/services/authService";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      nextErrors.mobile = "Enter a valid 10-digit Indian mobile number.";
    }
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!acceptedTerms) {
      nextErrors.acceptedTerms = "You must accept the Terms & Conditions.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    const result = await authService.signup({
      fullName: fullName.trim(),
      email: email.trim(),
      mobile: `+91${mobile.trim()}`,
      password,
      acceptedTerms
    });
    setLoading(false);

    if (!result.ok) {
      setServerError(result.message);
      showToast(result.message, "error");
      return;
    }

    router.push("/login");
  }

  return (
    <AuthShell
      title="Join the VK Publications Experience"
      subtitle="Create your account and build your digital library."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="auth-banner-error" role="alert">
            {serverError}
          </div>
        )}

        <AuthInput
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Aarav Sharma"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
        />

        <AuthInput
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <AuthInput
          label="Mobile Number"
          type="tel"
          autoComplete="tel-national"
          prefixText="+91"
          maxLength={10}
          placeholder="9876543210"
          value={mobile}
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
          error={errors.mobile}
        />

        <PasswordInput
          label="Password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        {password && (
          <div className="strength-meter" aria-live="polite">
            <div className={`strength-bars level-${passwordStrength.level}`}>
              <span />
              <span />
              <span />
            </div>
            <small>Password strength: {passwordStrength.label}</small>
          </div>
        )}

        <PasswordInput
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
        />

        <div className="auth-field">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
            />
            <span>I agree to VK Publications&apos;s Terms &amp; Conditions and Privacy Policy.</span>
          </label>
          {errors.acceptedTerms && (
            <span className="auth-error" role="alert">
              {errors.acceptedTerms}
            </span>
          )}
        </div>

        <button type="submit" className="primary-button full-button" disabled={loading}>
          {loading ? <Loader2 size={17} className="spin" /> : null}
          <span>{loading ? "Creating account..." : "Create Account"}</span>
          {!loading && <ArrowRight size={17} />}
        </button>

        <AuthDivider />

        <GoogleAuthButton
          label="Sign up with Google"
          onClick={() => showToast("Google sign-up requires OAuth configuration.", "info")}
        />

        <p className="auth-switch">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </form>

      {toast && <AuthToast message={toast.message} type={toast.type} />}
    </AuthShell>
  );
}
