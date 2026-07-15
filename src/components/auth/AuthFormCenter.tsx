"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type AuthFormCenterProps = {
  children: React.ReactNode;
  className?: string;
};

/** Centers the form in the viewport on refresh / navigation; page height (scrollbar) is unchanged. */
export function AuthFormCenter({ children, className }: AuthFormCenterProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const centerInViewport = () => {
      const rect = el.getBoundingClientRect();
      // Skip the hidden mobile/desktop branch (display: none → 0 size)
      if (rect.width === 0 || rect.height === 0) return;

      const absoluteTop = window.scrollY + rect.top;
      const nextY = absoluteTop - (window.innerHeight - rect.height) / 2;
      window.scrollTo({ top: Math.max(0, nextY), behavior: "auto" });
    };

    const frame = requestAnimationFrame(centerInViewport);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
