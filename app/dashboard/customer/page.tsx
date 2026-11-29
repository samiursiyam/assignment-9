"use client"

import { useCallback } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  CircleCheck,
  ClipboardList,
  PlusCircle,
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
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"

const ACTIVE_STATUSES = ["requested", "accepted", "in-progress"] as const

export default function CustomerOverviewPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.bookings.mine()
  }, [ensureToken])
  const { data: bookings, loading, error, reload } = useAsyncData(load)

  if (loading) return <DashboardSkeleton />
  if (error || !bookings) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const active = bookings.filter((booking) =>
    (ACTIVE_STATUSES as readonly string[]).includes(booking.status),
  ).length
  const completed = bookings.filter((booking) => booking.status === "completed").length

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer workspace"
        title="Your repair hub"
        description="Track every service request from the first message to the final payment."
        actions={
          <LinkButton href="/services">
            <PlusCircle className="size-4" aria-hidden="true" />
            Browse services
          </LinkButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total requests"
          value={bookings.length}
          icon={ClipboardList}
          tone="sky"
          hint="Every request you have made"
        />
        <StatCard
          label="Active jobs"
          value={active}
          icon={CalendarCheck}
          tone="amber"
          hint="Requested, accepted or in progress"
        />
        <StatCard
          label="Completed jobs"
          value={completed}
          icon={CircleCheck}
          tone="emerald"
          hint="Finished and ready to review"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Panel
          title="Request activity"
          description="Where your bookings stand right now"
          className="lg:col-span-3"
        >
          <StatusBarChart data={bookingStatusChartData(bookings)} />
        </Panel>

        <Panel
          title="Recent requests"
          description="The latest updates on your jobs"
          className="lg:col-span-2"
          action={
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View all
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          {bookings.length ? (
            <div className="space-y-3">
              {bookings.slice(0, 4).map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No requests yet"
              description="Find a technician and send your first service request."
              action={
                <LinkButton href="/services" size="sm">
                  Explore services
                </LinkButton>
              }
            />
          )}
        </Panel>
      </div>
    </div>
  )
}
