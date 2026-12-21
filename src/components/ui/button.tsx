import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-sm text-[0.9375rem] leading-none font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem]",
  {
    variants: {
      variant: {
        default:
          "border border-navy bg-navy text-white hover:border-navy-deep hover:bg-navy-deep active:bg-navy-deep",
        outline:
          "border border-navy/35 bg-transparent text-ink hover:border-navy hover:bg-paper",
        secondary:
          "border border-ink/15 bg-paper text-ink hover:border-ink/35 hover:bg-ivory",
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
