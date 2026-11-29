import { ArrowUpRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type StatTone = "neutral" | "sky" | "indigo" | "amber" | "emerald" | "rose"

const toneStyles: Record<StatTone, string> = {
  neutral: "bg-primary/8 text-primary ring-primary/10",
  sky: "bg-sky-500/10 text-sky-600 ring-sky-500/10 dark:text-sky-300",
  indigo: "bg-indigo-500/10 text-indigo-600 ring-indigo-500/10 dark:text-indigo-300",
  amber: "bg-amber-500/10 text-amber-600 ring-amber-500/10 dark:text-amber-300",
  emerald: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/10 dark:text-emerald-300",
  rose: "bg-rose-500/10 text-rose-600 ring-rose-500/10 dark:text-rose-300",
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  tone = "neutral",
  className,
}: {
  label: string
  value: string | number
  icon: LucideIcon
  hint?: string
  trend?: string
  tone?: StatTone
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex h-full min-h-[8.5rem] flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
            toneStyles[tone],
          )}
        >
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <p className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
          {value}
        </p>
        {trend ? (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[0.7rem] font-semibold text-emerald-600 dark:text-emerald-300">
            <ArrowUpRight className="size-3" aria-hidden="true" />
            {trend}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-2 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
