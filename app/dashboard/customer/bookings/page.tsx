"use client"

import { useCallback, useMemo, useState } from "react"
import { CalendarDays, Check, CreditCard, XCircle } from "lucide-react"
import { toast } from "sonner"

import { BookingCard } from "@/components/dashboard/booking-card"
import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { FilterSelect } from "@/components/dashboard/filter-select"
import { LinkButton } from "@/components/dashboard/link-button"
import { Thumbnail } from "@/components/dashboard/media"
import { Modal } from "@/components/dashboard/modal"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { PaymentBadge, StatusBadge } from "@/components/dashboard/status-badge"
import { TableSkeleton } from "@/components/dashboard/loading"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { errorMessage, formatDate, formatMoney } from "@/components/dashboard/format"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import {
  CANCELLABLE_BOOKING_STATUSES,
  STATUS_LABELS,
  type Booking,
  type BookingStatus,
} from "@/types"

type StatusFilter = "all" | BookingStatus

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({
    value: value as BookingStatus,
    label,
  })),
]

export default function CustomerBookingsPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.bookings.mine()
  }, [ensureToken])
  const { data: bookings, loading, error, reload } = useAsyncData(load)

  const [filter, setFilter] = useState<StatusFilter>("all")
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [acceptingId, setAcceptingId] = useState<string | null>(null)

  const visible = useMemo(
    () =>
      (bookings ?? []).filter(
        (booking) => filter === "all" || booking.status === filter,
      ),
    [bookings, filter],
  )

  const cancelBooking = async () => {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      await api.bookings.cancel(cancelTarget.id)
      toast.success("Request cancelled.")
      setCancelTarget(null)
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
    } finally {
      setCancelling(false)
    }
  }

  const acceptQuote = async (booking: Booking) => {
    setAcceptingId(booking.id)
    try {
      await api.bookings.acceptQuote(booking.id)
      toast.success("Quote accepted. The technician can start work now.")
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
    } finally {
      setAcceptingId(null)
    }
  }

  const payNow = async (booking: Booking) => {
    setPayingId(booking.id)
    try {
      const session = await api.payments.checkout(booking.id)
      window.location.assign(session.url)
    } catch (reason) {
      toast.error(errorMessage(reason))
      setPayingId(null)
    }
  }

  if (loading) return <TableSkeleton />
  if (error || !bookings) return <ErrorState message={error ?? undefined} onRetry={reload} />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer workspace"
        title="My bookings"
        description="Manage your requests, check technician details and settle completed jobs."
        actions={
          <LinkButton href="/services" variant="outline">
            <CalendarDays className="size-4" aria-hidden="true" />
            New request
          </LinkButton>
        }
      />

      <Panel
        title="All requests"
        description={`${visible.length} of ${bookings.length} bookings`}
        action={
          <FilterSelect
            label="Filter bookings by status"
            value={filter}
            onChange={setFilter}
            options={STATUS_OPTIONS}
            className="w-44"
          />
        }
        bodyClassName="p-0"
      >
        <DataTable
          caption="Your service bookings"
          rows={visible}
          rowKey={(booking) => booking.id}
          columns={[
            {
              key: "service",
              header: "Service",
              cell: (booking) => (
                <div className="flex min-w-0 items-center gap-3">
                  <Thumbnail
                    src={booking.serviceImage}
                    alt={booking.serviceTitle}
                    className="size-9 rounded-lg"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{booking.serviceTitle}</p>
                    <p className="text-xs text-muted-foreground">{booking.category}</p>
                  </div>
                </div>
              ),
            },
            {
              key: "technician",
              header: "Technician",
              cell: (booking) => booking.technicianName,
            },
            {
              key: "date",
              header: "Preferred date",
              cell: (booking) => formatDate(booking.preferredDate),
            },
            {
              key: "price",
              header: "Base / quote",
              cell: (booking) => (
                <span className="tabular-nums">
                  {formatMoney(booking.basePrice)} /{" "}
                  <span className="font-medium text-primary">
                    {formatMoney(booking.finalAmount || booking.basePrice)}
                  </span>
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              cell: (booking) => <StatusBadge status={booking.status} />,
            },
            {
              key: "payment",
              header: "Payment",
              cell: (booking) => <PaymentBadge status={booking.paymentStatus} />,
            },
            {
              key: "actions",
              header: "Actions",
              cell: (booking) => (
                <div className="flex flex-wrap items-center gap-2">
                  {booking.status === "quoted" ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={acceptingId === booking.id}
                      onClick={() => void acceptQuote(booking)}
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      {acceptingId === booking.id ? "Accepting…" : "Accept quote"}
                    </Button>
                  ) : null}
                  {CANCELLABLE_BOOKING_STATUSES.includes(booking.status) ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setCancelTarget(booking)}
                    >
                      <XCircle className="size-3.5" aria-hidden="true" />
                      Cancel
                    </Button>
                  ) : null}
                  {booking.status === "completed" &&
                  booking.paymentStatus === "unpaid" ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={payingId === booking.id}
                      onClick={() => void payNow(booking)}
                    >
                      <CreditCard className="size-3.5" aria-hidden="true" />
                      {payingId === booking.id ? "Opening…" : "Pay now"}
                    </Button>
                  ) : null}
                  {booking.status === "completed" &&
                  booking.paymentStatus === "paid" ? (
                    <span className="text-xs text-muted-foreground">Paid</span>
                  ) : null}
                </div>
              ),
            },
          ]}
          empty={
            bookings.length ? (
              <EmptyState
                icon={CalendarDays}
                title="No bookings match this filter"
                description="Try a different status to see more results."
                action={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setFilter("all")}
                  >
                    Clear filter
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="No bookings yet"
                description="When you request a service, it will show up here."
                action={
                  <LinkButton href="/services" size="sm">
                    Browse services
                  </LinkButton>
                }
              />
            )
          }
          mobileCard={(booking) => (
            <BookingCard
              booking={booking}
              showTimeline
              actions={
                <>
                  {booking.status === "quoted" ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={acceptingId === booking.id}
                      onClick={() => void acceptQuote(booking)}
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      {acceptingId === booking.id
                        ? "Accepting…"
                        : `Accept ${formatMoney(booking.finalAmount)} quote`}
                    </Button>
                  ) : null}
                  {CANCELLABLE_BOOKING_STATUSES.includes(booking.status) ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setCancelTarget(booking)}
                    >
                      <XCircle className="size-3.5" aria-hidden="true" />
                      Cancel request
                    </Button>
                  ) : null}
                  {booking.status === "completed" &&
                  booking.paymentStatus === "unpaid" ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={payingId === booking.id}
                      onClick={() => void payNow(booking)}
                    >
                      <CreditCard className="size-3.5" aria-hidden="true" />
                      {payingId === booking.id ? "Opening…" : "Pay now"}
                    </Button>
                  ) : null}
                </>
              }
            />
          )}
        />
      </Panel>

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel this request?"
        description="The technician will be notified. This cannot be undone."
        confirmLabel={cancelling ? "Cancelling…" : "Yes, cancel request"}
        tone="destructive"
        busy={cancelling}
        onConfirm={cancelBooking}
      >
        {cancelTarget ? (
          <div className="rounded-xl bg-muted/50 p-4 text-sm">
            <p className="font-semibold">{cancelTarget.serviceTitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatDate(cancelTarget.preferredDate)} · {cancelTarget.technicianName}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
