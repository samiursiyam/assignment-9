"use client"

import { useCallback, useMemo, useState } from "react"
import { CalendarDays, Check, XCircle } from "lucide-react"
import { toast } from "sonner"

import { BookingCard } from "@/components/dashboard/booking-card"
import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { FilterSelect } from "@/components/dashboard/filter-select"
import { TableSkeleton } from "@/components/dashboard/loading"
import { Thumbnail } from "@/components/dashboard/media"
import { Modal } from "@/components/dashboard/modal"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { PaymentBadge, StatusBadge } from "@/components/dashboard/status-badge"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { errorMessage, formatDate, formatMoney } from "@/components/dashboard/format"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import { STATUS_LABELS, type Booking, type BookingStatus } from "@/types"

type BookingFilter = "all" | BookingStatus

const FILTERS: { value: BookingFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({
    value: value as BookingStatus,
    label,
  })),
]

export default function AdminBookingsPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.admin.bookings()
  }, [ensureToken])
  const { data: bookings, loading, error, reload } = useAsyncData(load)

  const [filter, setFilter] = useState<BookingFilter>("all")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null)

  const visible = useMemo(
    () =>
      (bookings ?? []).filter(
        (booking) => filter === "all" || booking.status === filter,
      ),
    [bookings, filter],
  )

  const review = async (booking: Booking, status: "approved" | "rejected") => {
    setBusyId(booking.id)
    try {
      await api.admin.setBookingApproval(booking.id, status)
      toast.success(
        status === "approved"
          ? "Request approved. The technician can now send a quote."
          : "Request rejected.",
      )
      setRejectTarget(null)
      reload()
      return true
    } catch (reason) {
      toast.error(errorMessage(reason))
      return false
    } finally {
      setBusyId(null)
    }
  }

  const actionsFor = (booking: Booking) => {
    if (booking.status !== "requested") {
      return <span className="text-xs text-muted-foreground">—</span>
    }
    const busy = busyId === booking.id
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={() => void review(booking, "approved")}
        >
          <Check className="size-3.5" aria-hidden="true" />
          Approve
        </Button>
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={busy}
          onClick={() => setRejectTarget(booking)}
        >
          <XCircle className="size-3.5" aria-hidden="true" />
          Reject
        </Button>
      </div>
    )
  }

  if (loading) return <TableSkeleton />
  if (error || !bookings)
    return <ErrorState message={error ?? undefined} onRetry={reload} />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin workspace"
        title="Bookings"
        description="Approve new customer requests, then track every job through quote, work and payment."
      />

      <Panel
        title="All bookings"
        description={`${visible.length} of ${bookings.length} requests`}
        action={
          <FilterSelect
            label="Filter bookings by status"
            value={filter}
            onChange={setFilter}
            options={FILTERS}
            className="w-44"
          />
        }
        bodyClassName="p-0"
      >
        <DataTable
          caption="All platform bookings"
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
                    <p className="truncate text-xs text-muted-foreground">
                      {booking.category}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: "customer",
              header: "Customer",
              cell: (booking) => booking.customerName,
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
              key: "amount",
              header: "Quote",
              cell: (booking) => (
                <span className="font-medium tabular-nums">
                  {formatMoney(booking.finalAmount || booking.basePrice)}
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
              cell: (booking) => actionsFor(booking),
            },
          ]}
          empty={
            bookings.length ? (
              <EmptyState
                icon={CalendarDays}
                title="No bookings in this status"
                action={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setFilter("all")}
                  >
                    Show all
                  </Button>
                }
              />
            ) : (
              <EmptyState icon={CalendarDays} title="No bookings yet" />
            )
          }
          mobileCard={(booking) => (
            <BookingCard
              booking={booking}
              variant="admin"
              showTimeline
              actions={actionsFor(booking)}
            />
          )}
        />
      </Panel>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject this request?"
        description="The customer will see the request as rejected and can submit a new one."
        confirmLabel="Reject request"
        tone="destructive"
        busy={busyId === rejectTarget?.id}
        onConfirm={async () => {
          if (!rejectTarget) return
          const ok = await review(rejectTarget, "rejected")
          if (!ok) throw new Error("Reject failed")
        }}
      >
        {rejectTarget ? (
          <div className="rounded-xl bg-muted/50 p-4 text-sm">
            <p className="font-semibold">{rejectTarget.serviceTitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {rejectTarget.customerName} ·{" "}
              {formatDate(rejectTarget.preferredDate)}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
