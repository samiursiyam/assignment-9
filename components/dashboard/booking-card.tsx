import { CalendarDays, Wallet } from "lucide-react"

import { PaymentBadge, StatusBadge } from "@/components/dashboard/status-badge"
import { Thumbnail } from "@/components/dashboard/media"
import { formatDate, formatMoney } from "@/components/dashboard/format"
import { STATUS_LABELS, type Booking } from "@/types"
import { cn } from "cn"

export function BookingCard({
  booking,
  variant = "customer",
  actions,
  showTimeline = false,
  className,
}: {
  booking: Booking
  variant?: "customer" | "technician" | "admin"
  actions?: React.ReactNode
  showTimeline?: boolean
  className?: string
}) {
  const person =
    variant === "customer"
      ? { label: "Technician", value: booking.technicianName }
      : { label: "Customer", value: booking.customerName }

  return (
    <article
      className={cn(
        "rounded-2xl border border-border/70 bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-primary/25",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Thumbnail src={booking.serviceImage} alt={booking.serviceTitle} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold">
                {booking.serviceTitle}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {booking.category}
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </div>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:grid-cols-4">
        <div>
          <dt className="text-muted-foreground">{person.label}</dt>
          <dd className="mt-0.5 truncate font-medium">{person.value}</dd>
        </div>
        {variant === "admin" ? (
          <div>
            <dt className="text-muted-foreground">Technician</dt>
            <dd className="mt-0.5 truncate font-medium">
              {booking.technicianName}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-muted-foreground">Preferred date</dt>
          <dd className="mt-0.5 font-medium">{formatDate(booking.preferredDate)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Base / quote</dt>
          <dd className="mt-0.5 font-medium tabular-nums">
            {formatMoney(booking.basePrice)} /{" "}
            <span className="text-primary">
              {formatMoney(booking.finalAmount || booking.basePrice)}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Payment</dt>
          <dd className="mt-1">
            <PaymentBadge status={booking.paymentStatus} />
          </dd>
        </div>
      </dl>

      {booking.problemDescription ? (
        <p className="mt-4 line-clamp-2 rounded-xl bg-muted/45 px-3 py-2 text-xs text-muted-foreground">
          {booking.problemDescription}
        </p>
      ) : null}

      {["quoted", "quote-accepted", "in-progress", "completed"].includes(
        booking.status,
      ) && booking.finalAmount > 0 ? (
        <div className="mt-3 rounded-xl border border-primary/15 bg-primary/5 px-3 py-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">Technician quote</span>
            <span className="font-semibold tabular-nums text-primary">
              {formatMoney(booking.finalAmount)}
            </span>
          </div>
          {booking.quoteNote ? (
            <p className="mt-1 text-muted-foreground">{booking.quoteNote}</p>
          ) : null}
          {booking.status === "quoted" ? (
            <p className="mt-1 font-medium text-violet-600 dark:text-violet-300">
              Waiting for the customer to accept this quote.
            </p>
          ) : null}
        </div>
      ) : null}

      {showTimeline && booking.statusHistory?.length ? (
        <details className="group mt-3 text-xs">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            Status timeline ({booking.statusHistory.length})
          </summary>
          <ol className="mt-2 space-y-1.5 border-l border-border pl-3">
            {[...booking.statusHistory]
              .reverse()
              .slice(0, 4)
              .map((entry, index) => (
                <li key={`${entry.status}-${entry.changedAt}-${index}`} className="relative">
                  <span className="absolute -left-[1.05rem] top-1.5 size-1.5 rounded-full bg-primary" />
                  <span className="font-medium">
                    {STATUS_LABELS[entry.status] ?? entry.status}
                  </span>
                  <span className="ml-2 text-muted-foreground">
                    {formatDate(entry.changedAt)}
                  </span>
                </li>
              ))}
          </ol>
        </details>
      ) : null}

      {actions ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
          {actions}
        </div>
      ) : null}

      {!actions && variant === "customer" && booking.status === "completed" ? (
        <p className="mt-4 flex items-center gap-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
          <Wallet className="size-3.5" aria-hidden="true" />
          {booking.paymentStatus === "paid"
            ? "Paid — thank you! This service can be requested again."
            : "Payment is due. Settle it from the bookings page."}
        </p>
      ) : null}
    </article>
  )
}
