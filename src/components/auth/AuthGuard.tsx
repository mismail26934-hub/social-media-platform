"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppSelector } from "@/store";

type AuthGuardProps = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

const defaultFallback = (
  <div className="min-h-screen bg-black" aria-busy="true" />
);

/**
 * Gates authenticated routes without causing SSR/client hydration mismatches.
 * Auth is restored from localStorage after mount, so the first client render
 * must match the server (both show fallback until ready).
 */
export function AuthGuard({
  children,
  fallback = defaultFallback,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useAppSelector((s) => s.auth.token);
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !hydrated) return;
    if (!token) {
      const returnTo = encodeURIComponent(pathname);
      router.replace(`/login?returnTo=${returnTo}`);
    }
  }, [mounted, hydrated, token, pathname, router]);

  if (!mounted || !hydrated || !token) return fallback;
  return children;
}
