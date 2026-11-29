import { MapPin } from "lucide-react"

import { Thumbnail } from "@/components/dashboard/media"
import { ApprovalBadge } from "@/components/dashboard/status-badge"
import { formatMoney } from "@/components/dashboard/format"
import type { Service } from "@/types"
import { cn } from "@/lib/utils"

export function ServiceCard({
  service,
  actions,
  className,
}: {
  service: Service
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <article
      className={cn(
        "rounded-2xl border border-border/70 bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-primary/25",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Thumbnail src={service.image} alt={service.title} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold">{service.title}</h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="size-3" aria-hidden="true" />
                {service.serviceArea}
              </p>
            </div>
            <ApprovalBadge status={service.approvalStatus} />
          </div>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-xs text-muted-foreground">
        {service.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
        <span className="font-semibold text-primary tabular-nums">
          {formatMoney(service.basePrice)}
        </span>
        <span className="text-muted-foreground">
          {service.category} · {service.serviceMode}
        </span>
      </div>

      {actions ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </article>
  )
}
