"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";

export type BrandLogoVariant =
  | "default"
  | "compact"
  | "auth"
  | "footer"
  | "mobile"
  | "icon";

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  subtitle?: string;
  href?: string | null;
  className?: string;
}

export function BrandLogo({
  variant = "default",
  subtitle = "Your Story. Your Moment.",
  href = "/",
  className = "",
}: BrandLogoProps) {
  const isIconOnly = variant === "icon";
  const isAuth = variant === "auth";
  const isCompact = variant === "compact" || variant === "mobile";

  const iconSize = isAuth
    ? "h-11 w-11 rounded-2xl"
    : isCompact
      ? "h-8 w-8 rounded-lg"
      : "h-9 w-9 rounded-xl";

  const svgSize = isAuth ? "h-6 w-6" : isCompact ? "h-4 w-4" : "h-5 w-5";
  const titleSize = isAuth
    ? "text-xl"
    : isCompact
      ? "text-sm"
      : "text-base";

  const content = (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${
        isAuth ? "flex-col text-center gap-2" : ""
      } ${className}`}
    >
      <span
        className={`flex shrink-0 items-center justify-center bg-[#ff641c]/15 text-[#ff641c] ring-1 ring-[#ff641c]/30 ${iconSize}`}
        aria-hidden="true"
      >
        <BookOpen className={svgSize} />
      </span>
      {!isIconOnly && (
        <span className="flex flex-col leading-tight">
          <span className={`font-bold tracking-tight text-[#f8fafc] ${titleSize}`}>
            VK <span className="text-[#ff641c]">Publications</span>
          </span>
          {(variant === "default" || variant === "footer") && subtitle && (
            <span className="text-[11px] font-normal text-[#aab2c2]">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} aria-label="VK Publications Home" className="inline-flex items-center">
        {content}
      </Link>
    );
  }

  return content;
}
