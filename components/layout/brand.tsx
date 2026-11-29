import Link from "next/link"
import { Wrench } from "lucide-react"

import { cn } from "@/lib/utils"

export function Brand({
  className,
  compact = false,
  light = false,
}: {
  className?: string
  compact?: boolean
  light?: boolean
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2", className)}
      aria-label="FixMate home"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm shadow-teal-600/30">
        <Wrench className="size-5" strokeWidth={2.4} />
      </span>
      {!compact && (
        <span
          className={cn(
            "text-xl font-bold tracking-tight",
            light ? "text-white" : "text-slate-900 dark:text-white",
          )}
        >
          Fix
          <span className={light ? "text-teal-400" : "text-teal-600 dark:text-teal-400"}>
            Mate
          </span>
        </span>
      )}
    </Link>
  )
}
