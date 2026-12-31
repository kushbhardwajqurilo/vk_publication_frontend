"use client";

import { useState } from "react";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  prefixText?: string;
}

export function AuthInput({ label, error, prefixText, id, className = "", ...props }: AuthInputProps) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="auth-field">
      <label htmlFor={inputId}>{label}</label>
      <div className={`auth-input-box ${error ? "has-error" : ""}`}>
        {prefixText && <span className="auth-prefix">{prefixText}</span>}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={className}
          {...props}
        />
      </div>
      {error && (
        <span id={`${inputId}-error`} className="auth-error" role="alert">
          <AlertCircle size={13} /> {error}
        </span>
      )}
    </div>
  );
}

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function PasswordInput({ label, error, id, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="auth-field">
      <label htmlFor={inputId}>{label}</label>
      <div className={`auth-input-box ${error ? "has-error" : ""}`}>
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        <button
          type="button"
          className="auth-eye-btn"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && (
        <span id={`${inputId}-error`} className="auth-error" role="alert">
          <AlertCircle size={13} /> {error}
        </span>
      )}
    </div>
  );
}

export function GoogleAuthButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="auth-google-btn" onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
        />
      </svg>
      <span>{label}</span>
    </button>
  );
}

export function AuthDivider() {
  return (
    <div className="auth-divider" role="separator">
      <span />
      <small>OR</small>
      <span />
    </div>
  );
}

export function AuthToast({ message, type = "info" }: { message: string; type?: "info" | "error" }) {
  if (!message) return null;
  return (
    <div className={`toast ${type === "error" ? "toast-error" : ""}`} role="status" aria-live="polite">
      {type === "error" ? <AlertCircle size={17} /> : <Check size={17} />}
      <span>{message}</span>
    </div>
  );
}
