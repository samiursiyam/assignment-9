"use client"

import { useCallback } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CircleCheck,
  ClipboardCheck,
  Clock3,
  Inbox,
  PlusCircle,
  Wallet,
  Wrench,
} from "lucide-react"

import { bookingStatusChartData } from "@/components/dashboard/chart-data"
import { BookingCard } from "@/components/dashboard/booking-card"
import { StatusBarChart } from "@/components/dashboard/charts"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { DashboardSkeleton } from "@/components/dashboard/loading"
import { LinkButton } from "@/components/dashboard/link-button"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { StatCard } from "@/components/dashboard/stat-card"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { formatMoney } from "@/components/dashboard/format"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"

export default function TechnicianOverviewPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    const [services, bookings] = await Promise.all([
      api.services.mine(),
      api.bookings.technician(),
    ])
    return { services, bookings }
  }, [ensureToken])
  const { data, loading, error, reload } = useAsyncData(load)

  if (loading) return <DashboardSkeleton />
  if (error || !data) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const { services, bookings } = data
  const approved = services.filter((service) => service.approvalStatus === "approved").length
  const pendingApproval = services.filter(
    (service) => service.approvalStatus === "pending",
  ).length
  const requests = bookings.filter((booking) => booking.status === "requested").length
  const accepted = bookings.filter((booking) => booking.status === "accepted").length
  const paidBookings = bookings.filter((booking) => booking.paymentStatus === "paid")
  const totalIncome = paidBookings.reduce(
    (sum, booking) => sum + (Number(booking.finalAmount) || 0),
    0,
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Technician workspace"
        title="Good to see you"
        description="Keep your listings fresh and respond quickly to new requests."
        actions={
          <LinkButton href="/dashboard/technician/add-service">
            <PlusCircle className="size-4" aria-hidden="true" />
            Add service
          </LinkButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total services"
          value={services.length}
          icon={Wrench}
          tone="sky"
          hint="Listings you have created"
        />
        <StatCard
          label="Approved services"
          value={approved}
          icon={CircleCheck}
          tone="emerald"
          hint="Visible to customers"
        />
        <StatCard
          label="Pending requests"
          value={requests}
          icon={Inbox}
          tone="amber"
          hint="Waiting for your response"
        />
        <StatCard
          label="Total income"
          value={formatMoney(totalIncome)}
          icon={Wallet}
          tone="emerald"
          hint={`From ${paidBookings.length} paid job${paidBookings.length === 1 ? "" : "s"}`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Panel
          title="Request pipeline"
          description="Every request assigned to your email"
          className="lg:col-span-3"
        >
          <StatusBarChart data={bookingStatusChartData(bookings)} />
        </Panel>

        <div className="space-y-5 lg:col-span-2">
          <Panel
            title="Needs attention"
            description="A quick look at your queue"
            action={
              <Link
                href="/dashboard/technician/requests"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Requests
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-amber-500/8 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <Inbox className="size-4 text-amber-600" aria-hidden="true" />
                  New requests
                </span>
                <span className="font-semibold tabular-nums">{requests}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-indigo-500/8 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <Clock3 className="size-4 text-indigo-600" aria-hidden="true" />
                  Awaiting approval
                </span>
                <span className="font-semibold tabular-nums">{pendingApproval}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-violet-500/8 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <CircleCheck className="size-4 text-violet-600" aria-hidden="true" />
                  Accepted jobs
                </span>
                <span className="font-semibold tabular-nums">{accepted}</span>
              </div>
            </div>
          </Panel>

          <Panel
            title="Recent requests"
            action={
              <Link
                href="/dashboard/technician/requests"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                View all
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {bookings.length ? (
              <div className="space-y-3">
                {bookings.slice(0, 3).map((booking) => (
                  <BookingCard key={booking.id} booking={booking} variant="technician" />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={ClipboardCheck}
                title="No requests yet"
                description="Approved services will start bringing in customer requests."
              />
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
