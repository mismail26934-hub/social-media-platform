import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Text input — Figma InputField (39419:9079)
 * Default / Fill / Error / Disabled container styles.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Container — Figma Input Container (h 48, px 16, py 8, radius-xl 12)
        "h-12 w-full min-w-0 rounded-[12px] border border-border bg-surface px-4 py-2",
        // Text md/Regular — placeholder / empty
        "text-base font-normal leading-[30px] tracking-[-0.32px] text-foreground",
        "placeholder:font-normal placeholder:text-[#535862]",
        // Focus — keep border token; no purple ring (not in Figma)
        "outline-none transition-colors focus-visible:border-border focus-visible:ring-0",
        // Error — accent/red #b41759
        "aria-invalid:border-[#b41759] aria-invalid:ring-0",
        // Disabled — Figma Property 1=Disbaled
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-[#d5d7da] disabled:bg-[#f5f5f5] disabled:text-[#0a0d12] disabled:opacity-100",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input }
