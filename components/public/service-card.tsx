import Link from "next/link"
import { ArrowRight, Clock3, MapPin, Store, Truck } from "lucide-react"

import type { Service } from "@/types"

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {service.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={service.image}
            alt={service.title}
            className="size-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-teal-700 shadow-sm">
          {service.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-base leading-snug font-semibold">
          {service.title}
        </h3>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            {service.serviceMode === "Home Visit" ? (
              <Truck className="size-3.5" />
            ) : (
              <Store className="size-3.5" />
            )}
            {service.serviceMode}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {service.serviceArea}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="size-3.5" />
            {service.estimatedDuration}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-3">
          <div>
            <p className="text-[11px] text-muted-foreground">Starting at</p>
            <p className="text-lg font-bold text-teal-700 dark:text-teal-400">
              ${Number(service.basePrice).toFixed(2)}
            </p>
          </div>
          <span className="max-w-28 truncate text-xs text-muted-foreground">
            {service.technicianName}
          </span>
        </div>

        <Link
          href={`/services/${service.id}`}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
        >
          View Details <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  )
}
