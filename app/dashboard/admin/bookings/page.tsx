"use client"

import { useCallback, useMemo, useState } from "react"
import { CalendarDays } from "lucide-react"

import { BookingCard } from "@/components/dashboard/booking-card"
import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { FilterSelect } from "@/components/dashboard/filter-select"
import { TableSkeleton } from "@/components/dashboard/loading"
import { Thumbnail } from "@/components/dashboard/media"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { PaymentBadge, StatusBadge } from "@/components/dashboard/status-badge"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { formatDate, formatMoney } from "@/components/dashboard/format"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import { STATUS_LABELS, type BookingStatus } from "@/types"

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

  const visible = useMemo(
    () =>
      (bookings ?? []).filter(
        (booking) => filter === "all" || booking.status === filter,
      ),
    [bookings, filter],
  )

  if (loading) return <TableSkeleton />
  if (error || !bookings)
    return <ErrorState message={error ?? undefined} onRetry={reload} />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin workspace"
        title="Bookings"
        description="Read-only monitoring of every repair job on the platform and its current payment state."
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
              header: "Amount",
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
            <BookingCard booking={booking} variant="admin" showTimeline />
          )}
        />
      </Panel>
    </div>
  )
}
