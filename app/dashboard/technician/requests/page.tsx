"use client"

import { useCallback, useMemo, useState } from "react"
import {
  CircleCheck,
  CircleDollarSign,
  Inbox,
  Play,
  Send,
} from "lucide-react"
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
  { value: "requested", label: "Pending review" },
  { value: "approved", label: "Awaiting quote" },
  { value: "quoted", label: "Quote sent" },
  { value: "quote-accepted", label: "Quote accepted" },
  { value: "in-progress", label: "In progress" },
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
  const [quoteTarget, setQuoteTarget] = useState<Booking | null>(null)
  const [quoteAmount, setQuoteAmount] = useState("")
  const [quoteNote, setQuoteNote] = useState("")
  const [completing, setCompleting] = useState<Booking | null>(null)

  const visible = useMemo(
    () =>
      (bookings ?? []).filter(
        (booking) => filter === "all" || booking.status === filter,
      ),
    [bookings, filter],
  )

  const changeStatus = async (
    booking: Booking,
    status: BookingStatus,
    message: string,
  ) => {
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

  const openQuote = (booking: Booking) => {
    setQuoteAmount(
      String(
        booking.status === "quoted"
          ? booking.finalAmount
          : booking.basePrice || booking.finalAmount || "",
      ),
    )
    setQuoteNote(booking.quoteNote ?? "")
    setQuoteTarget(booking)
  }

  const sendQuote = async () => {
    if (!quoteTarget) return
    const amount = Number(quoteAmount)
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a quote amount greater than 0.")
      throw new Error("Invalid quote amount")
    }

    setBusyId(quoteTarget.id)
    try {
      await api.bookings.quote(quoteTarget.id, {
        amount,
        note: quoteNote.trim() || undefined,
      })
      toast.success("Quote sent. The customer needs to accept it before work starts.")
      setQuoteTarget(null)
      setQuoteAmount("")
      setQuoteNote("")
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
    setBusyId(completing.id)
    try {
      await api.bookings.updateStatus(completing.id, { status: "completed" })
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
        <span className="text-xs text-muted-foreground">
          Waiting for admin approval
        </span>
      )
    }
    if (booking.status === "approved") {
      return (
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={() => openQuote(booking)}
        >
          <Send className="size-3.5" aria-hidden="true" />
          Send quote
        </Button>
      )
    }
    if (booking.status === "quoted") {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">
            Waiting for customer to accept
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => openQuote(booking)}
          >
            <CircleDollarSign className="size-3.5" aria-hidden="true" />
            Revise quote
          </Button>
        </div>
      )
    }
    if (booking.status === "quote-accepted") {
      return (
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={() =>
            void changeStatus(booking, "in-progress", "Work started.")
          }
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
          onClick={() => setCompleting(booking)}
        >
          <CircleCheck className="size-3.5" aria-hidden="true" />
          Mark completed
        </Button>
      )
    }
    if (booking.status === "completed") {
      return (
        <span className="text-xs text-muted-foreground">
          {booking.paymentStatus === "paid" ? "Paid" : "Awaiting payment"}
        </span>
      )
    }
    return null
  }

  if (loading) return <TableSkeleton />
  if (error || !bookings)
    return <ErrorState message={error ?? undefined} onRetry={reload} />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Technician workspace"
        title="Service requests"
        description="Send quotes for approved jobs, start work once the customer agrees and mark the job complete."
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
        open={Boolean(quoteTarget)}
        onClose={() => setQuoteTarget(null)}
        title={quoteTarget?.status === "quoted" ? "Revise quote" : "Send a price quote"}
        description="The customer must accept this quote before you can start the work."
        confirmLabel={busyId === quoteTarget?.id ? "Sending…" : "Send quote"}
        busy={busyId === quoteTarget?.id}
        onConfirm={sendQuote}
      >
        {quoteTarget ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              <p className="font-semibold">{quoteTarget.serviceTitle}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {quoteTarget.customerName} · {formatDate(quoteTarget.preferredDate)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Base price: {formatMoney(quoteTarget.basePrice)}
              </p>
            </div>
            <Field
              id="quote-amount"
              label="Quote amount (BDT)"
              required
              hint="This is the final amount the customer pays after completion."
            >
              <input
                id="quote-amount"
                type="number"
                min="1"
                step="0.01"
                className={inputClass}
                value={quoteAmount}
                onChange={(event) => setQuoteAmount(event.target.value)}
              />
            </Field>
            <Field
              id="quote-note"
              label="Note to customer"
              hint="Optional — mention parts, labour and warranty. Max 500 characters."
            >
              <textarea
                id="quote-note"
                rows={3}
                maxLength={500}
                className={inputClass}
                value={quoteNote}
                onChange={(event) => setQuoteNote(event.target.value)}
              />
            </Field>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(completing)}
        onClose={() => setCompleting(null)}
        title="Mark job as completed"
        description="The customer will be able to pay the agreed quote after completion."
        confirmLabel="Complete job"
        busy={busyId === completing?.id}
        onConfirm={completeRequest}
      >
        {completing ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              <p className="font-semibold">{completing.serviceTitle}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {completing.customerName} · {formatDate(completing.preferredDate)}
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-sm">
              <span className="font-medium">Agreed quote</span>
              <span className="font-semibold tabular-nums text-primary">
                {formatMoney(completing.finalAmount)}
              </span>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
