"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { authService } from "@/services/authService";

type GuardState = "loading" | "authenticated" | "unauthenticated" | "error";

interface GuestOnlyGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
}

function getSafeRedirect(target?: string): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return "/";
  }
  return target;
}

export function GuestOnlyGuard({ children, redirectTo }: GuestOnlyGuardProps) {
  const router = useRouter();
  const [state, setState] = useState<GuardState>("loading");

  const checkSession = useCallback(async () => {
    setState("loading");
    const status = await authService.checkSessionStatus();
    if (status === "authenticated") {
      setState("authenticated");
      router.replace(getSafeRedirect(redirectTo));
    } else if (status === "unauthenticated") {
      setState("unauthenticated");
    } else {
      setState("error");
    }
  }, [redirectTo, router]);

  useEffect(() => {
    void checkSession();

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setState("loading");
        void checkSession();
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [checkSession]);

  if (state === "error") {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-[#080b13] text-zinc-300 px-4"
        role="alert"
      >
        <div className="flex flex-col items-center gap-3 text-center max-w-sm">
          <p className="text-sm text-zinc-300">
            Unable to verify your session right now. Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => void checkSession()}
            className="px-4 py-2 rounded-lg bg-[#ff641c] hover:bg-[#ff8a26] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (state !== "unauthenticated") {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-[#080b13] text-zinc-300"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-[#ff641c]" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
