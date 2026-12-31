"use client";

import Link from "next/link";
import { BookOpen, Sparkles } from "lucide-react";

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
          <Link href="/" className="brand auth-brand">
            <span className="brand-mark">
              <BookOpen size={26} strokeWidth={2.5} />
            </span>
            <span className="brand-copy">
              <strong>
                Page<span>Turn</span>
              </strong>
              <small>Your Story. Your Moment.</small>
            </span>
          </Link>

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
          <Link href="/" className="brand" aria-label="VK Publications home">
            <span className="brand-mark">
              <BookOpen size={24} strokeWidth={2.5} />
            </span>
            <span className="brand-copy">
              <strong>
                VK<span>Publications</span>
              </strong>
              <small>Your Story. Your Moment.</small>
            </span>
          </Link>
        </div>

        <div className="auth-card">
          <header className="auth-card-header">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}
