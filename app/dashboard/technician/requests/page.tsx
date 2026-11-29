"use client"

import { useCallback, useMemo, useState } from "react"
import { Check, CircleCheck, Inbox, Play, XCircle } from "lucide-react"
import { toast } from "sonner"

import { BookingCard } from "@/components/dashboard/booking-card"
import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { Field, inputClass } from "@/components/dashboard/form"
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
import type { Booking, BookingStatus } from "@/types"

type RequestFilter = "all" | BookingStatus

const FILTERS: { value: RequestFilter; label: string }[] = [
  { value: "all", label: "All requests" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
]

export default function TechnicianRequestsPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.bookings.technician()
  }, [ensureToken])
  const { data: bookings, loading, error, reload } = useAsyncData(load)

  const [filter, setFilter] = useState<RequestFilter>("all")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null)
  const [completing, setCompleting] = useState<Booking | null>(null)
  const [finalAmount, setFinalAmount] = useState("")

  const visible = useMemo(
    () =>
      (bookings ?? []).filter(
        (booking) => filter === "all" || booking.status === filter,
      ),
    [bookings, filter],
  )

  const changeStatus = async (booking: Booking, status: BookingStatus, message: string) => {
    setBusyId(booking.id)
    try {
      await api.bookings.updateStatus(booking.id, { status })
      toast.success(message)
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
    } finally {
      setBusyId(null)
    }
  }

  const rejectRequest = async () => {
    if (!rejectTarget) return
    setBusyId(rejectTarget.id)
    try {
      await api.bookings.updateStatus(rejectTarget.id, { status: "rejected" })
      toast.success("Request rejected.")
      setRejectTarget(null)
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
      throw reason
    } finally {
      setBusyId(null)
    }
  }

  const completeRequest = async () => {
    if (!completing) return
    const amount = Number(finalAmount)
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a final amount greater than 0.")
      throw new Error("Invalid final amount")
    }
    setBusyId(completing.id)
    try {
      await api.bookings.updateStatus(completing.id, {
        status: "completed",
        finalAmount: amount,
      })
      toast.success("Job marked complete. The customer can pay now.")
      setCompleting(null)
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
      throw reason
    } finally {
      setBusyId(null)
    }
  }

  const actionsFor = (booking: Booking) => {
    const busy = busyId === booking.id
    if (booking.status === "requested") {
      return (
        <>
          <Button
            type="button"
            size="sm"
            disabled={busy}
            onClick={() => void changeStatus(booking, "accepted", "Request accepted.")}
          >
            <Check className="size-3.5" aria-hidden="true" />
            Accept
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
        </>
      )
    }
    if (booking.status === "accepted") {
      return (
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={() => void changeStatus(booking, "in-progress", "Work started.")}
        >
          <Play className="size-3.5" aria-hidden="true" />
          Start work
        </Button>
      )
    }
    if (booking.status === "in-progress") {
      return (
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={() => {
            setFinalAmount(String(booking.finalAmount || booking.basePrice || ""))
            setCompleting(booking)
          }}
        >
          <CircleCheck className="size-3.5" aria-hidden="true" />
          Mark completed
        </Button>
      )
    }
    return null
  }

  if (loading) return <TableSkeleton />
  if (error || !bookings) return <ErrorState message={error ?? undefined} onRetry={reload} />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Technician workspace"
        title="Service requests"
        description="Accept jobs, update progress and confirm the final amount with precision."
      />

      <Panel
        title="Incoming and active"
        description={`${visible.length} of ${bookings.length} requests`}
        action={
          <FilterSelect
            label="Filter requests by status"
            value={filter}
            onChange={setFilter}
            options={FILTERS}
            className="w-44"
          />
        }
        bodyClassName="p-0"
      >
        <DataTable
          caption="Service requests assigned to you"
          rows={visible}
          rowKey={(booking) => booking.id}
          columns={[
            {
              key: "service",
              header: "Service / customer",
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
                      {booking.customerName}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: "date",
              header: "Preferred date",
              cell: (booking) => formatDate(booking.preferredDate),
            },
            {
              key: "address",
              header: "Address",
              cell: (booking) => (
                <span className="line-clamp-1 text-muted-foreground">
                  {booking.address}
                </span>
              ),
            },
            {
              key: "amount",
              header: "Base / final",
              cell: (booking) => (
                <span className="tabular-nums">
                  {formatMoney(booking.basePrice)} /{" "}
                  <span className="font-medium text-primary">
                    {formatMoney(booking.finalAmount)}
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
              cell: (booking) =>
                booking.status === "completed" ? (
                  <PaymentBadge status={booking.paymentStatus} />
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                ),
            },
            {
              key: "actions",
              header: "Actions",
              cell: (booking) => (
                <div className="flex items-center gap-2">{actionsFor(booking)}</div>
              ),
            },
          ]}
          empty={
            bookings.length ? (
              <EmptyState
                title="Nothing in this status"
                description="Try another status to see more of your requests."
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
              <EmptyState
                icon={Inbox}
                title="No requests yet"
                description="Customer requests for your approved services will appear here."
              />
            )
          }
          mobileCard={(booking) => (
            <BookingCard
              booking={booking}
              variant="technician"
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
        description="Let the customer know this job is not something you can take on."
        confirmLabel="Reject request"
        tone="destructive"
        busy={busyId === rejectTarget?.id}
        onConfirm={rejectRequest}
      >
        {rejectTarget ? (
          <div className="rounded-xl bg-muted/50 p-4 text-sm">
            <p className="font-semibold">{rejectTarget.serviceTitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {rejectTarget.customerName} · {formatDate(rejectTarget.preferredDate)}
            </p>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(completing)}
        onClose={() => setCompleting(null)}
        title="Mark job as completed"
        description="Confirm the final amount before the customer is asked to pay."
        confirmLabel="Complete job"
        busy={busyId === completing?.id}
        onConfirm={completeRequest}
      >
        {completing ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              <p className="font-semibold">{completing.serviceTitle}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Base price: {formatMoney(completing.basePrice)}
              </p>
            </div>
            <Field
              id="final-amount"
              label="Final amount (BDT)"
              required
              hint="Include any extra work agreed with the customer."
            >
              <input
                id="final-amount"
                type="number"
                min="1"
                step="0.01"
                className={inputClass}
                value={finalAmount}
                onChange={(event) => setFinalAmount(event.target.value)}
              />
            </Field>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
