import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-28 w-full rounded-sm border border-input bg-white/75 px-3.5 py-3 text-base leading-relaxed text-ink transition-[border-color,background-color] outline-none placeholder:text-muted-foreground/75 focus-visible:border-navy focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:bg-danger/5",
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
