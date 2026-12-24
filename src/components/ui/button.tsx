import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[6px] font-semibold transition-[background-color,color,transform] duration-150 ease-out select-none active:translate-y-px",
  {
    variants: {
      variant: {
        ink: "bg-ink text-paper hover:bg-ink/85",
        /** only on ink surfaces */
        sun: "bg-sun text-ink hover:bg-paper",
      },
      size: {
        default: "h-11 px-5 text-sm",
        lg: "h-13 px-7 text-[16px]",
      },
    },
    defaultVariants: { variant: "ink", size: "default" },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button }
