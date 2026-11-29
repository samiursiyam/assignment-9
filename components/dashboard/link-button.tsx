import type { ComponentProps } from "react"
import type { VariantProps } from "class-variance-authority"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type LinkButtonProps = ComponentProps<typeof Link> &
  VariantProps<typeof buttonVariants>

/** A real Link with the shared Button styles (Base UI Button has no asChild). */
export function LinkButton({
  variant,
  size,
  className,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}
