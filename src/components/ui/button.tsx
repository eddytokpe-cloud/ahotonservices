import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full text-[0.9375rem] leading-none font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem] [&_svg]:transition-transform [&_svg]:duration-300 [&_svg]:ease-out hover:[&>svg:last-child]:translate-x-0.5",
  {
    variants: {
      variant: {
        default:
          "border border-navy bg-navy text-white shadow-[0_12px_26px_-14px_rgba(12,63,102,0.75)] after:pointer-events-none after:absolute after:inset-0 after:-translate-x-[120%] after:bg-gradient-to-r after:from-transparent after:via-white/25 after:to-transparent after:transition-transform after:duration-700 after:ease-out hover:border-navy-deep hover:bg-navy-deep hover:shadow-[0_18px_36px_-16px_rgba(12,63,102,0.8)] hover:after:translate-x-[120%] active:bg-navy-deep",
        outline:
          "border border-navy/25 bg-transparent text-ink hover:border-navy hover:bg-white",
        secondary:
          "border border-ink/10 bg-white text-ink hover:border-ink/25 hover:bg-paper",
        ghost: "border border-transparent bg-transparent text-ink hover:bg-paper",
        link: "h-auto border-0 bg-transparent p-0 text-navy underline decoration-navy/40 underline-offset-4 hover:decoration-navy",
        destructive:
          "border border-danger bg-danger text-white hover:bg-danger/90",
      },
      size: {
        default: "min-h-11 px-5 py-3",
        sm: "min-h-11 px-4 py-2.5 text-sm",
        lg: "min-h-12 px-6 py-3.5 text-base",
        icon: "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
