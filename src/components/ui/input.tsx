import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-sm border border-input bg-white/75 px-3.5 py-2 text-base text-ink transition-[border-color,background-color] outline-none selection:bg-navy selection:text-white placeholder:text-muted-foreground/75 focus-visible:border-navy focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:bg-danger/5 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-semibold file:text-ink",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
