"use client";

import { Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/branding/BrandLogo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <main className="auth-page">
      <section className="auth-visual" aria-hidden="true">
        <div className="auth-visual-bg" />
        <div className="auth-visual-shade" />
        <div className="auth-visual-content">
          <BrandLogo variant="default" className="auth-brand" />

          <div className="auth-visual-copy">
            <span className="eyebrow">
              <Sparkles size={13} /> READING REIMAGINED
            </span>
            <h2>Every great story begins on the first page.</h2>
            <p>
              Download ebooks in seconds, discover bestselling authors, and unlock exclusive member offers across your library.
            </p>
          </div>
        </div>
      </section>

      <section className="auth-form-pane">
        <div className="auth-mobile-header">
          <BrandLogo variant="mobile" />
        </div>

        <div className="auth-card">
          <header className="auth-card-header">
            <div className="mb-4 flex justify-center">
              <BrandLogo variant="auth" />
            </div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}
