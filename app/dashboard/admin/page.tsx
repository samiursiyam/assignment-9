"use client"

import { useCallback } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ClipboardList,
  Clock3,
  ShieldCheck,
  UserRoundPlus,
  Users,
} from "lucide-react"

import { approvalChartData } from "@/components/dashboard/chart-data"
import { StatusPieChart } from "@/components/dashboard/charts"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { Avatar } from "@/components/dashboard/media"
import { DashboardSkeleton } from "@/components/dashboard/loading"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { ApprovalBadge } from "@/components/dashboard/status-badge"
import { StatCard } from "@/components/dashboard/stat-card"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { formatDate } from "@/components/dashboard/format"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"

export default function AdminOverviewPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    const [users, services, bookings] = await Promise.all([
      api.admin.users(),
      api.admin.services(),
      api.admin.bookings(),
    ])
    return { users, services, bookings }
  }, [ensureToken])
  const { data, loading, error, reload } = useAsyncData(load)

  if (loading) return <DashboardSkeleton />
  if (error || !data) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const { users, services, bookings } = data
  const technicians = users.filter((user) => user.role === "technician").length
  const pending = services.filter((service) => service.approvalStatus === "pending")
  const pendingRequests = bookings.filter((booking) => booking.status === "requested")
  const recentUsers = [...users]
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin workspace"
        title="Platform overview"
        description="Monitor growth, review the approval queue and keep bookings on track."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total users"
          value={users.length}
          icon={Users}
          tone="sky"
          hint="Customers, technicians and admins"
        />
        <StatCard
          label="Technicians"
          value={technicians}
          icon={UserRoundPlus}
          tone="indigo"
          hint="Service providers on the platform"
        />
        <StatCard
          label="Pending services"
          value={pending.length}
          icon={Clock3}
          tone="amber"
          hint="Listings awaiting your review"
        />
        <StatCard
          label="Requests to review"
          value={pendingRequests.length}
          icon={ClipboardList}
          tone="indigo"
          hint="Customer bookings waiting for approval"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Panel
          title="Approval mix"
          description="How service listings are performing"
          className="lg:col-span-3"
        >
          <StatusPieChart data={approvalChartData(services)} />
        </Panel>

        <Panel
          title="Review queue"
          description="Recently submitted listings"
          className="lg:col-span-2"
          action={
            <Link
              href="/dashboard/admin/services"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Review all
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          {pending.length ? (
            <div className="space-y-3">
              {pending.slice(0, 4).map((service) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/60 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{service.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {service.technicianName}
                    </p>
                  </div>
                  <ApprovalBadge status={service.approvalStatus} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ShieldCheck}
              title="Queue is clear"
              description="No services are waiting for approval."
            />
          )}
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Recent sign-ups" description="Newest members first">
          {recentUsers.length ? (
            <ul className="space-y-3">
              {recentUsers.map((user) => (
                <li key={user.id} className="flex items-center gap-3">
                  <Avatar src={user.image} name={user.name} className="size-9" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground capitalize">
                    {user.role}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No users yet" description="Sign-ups will appear here." />
          )}
        </Panel>

        <Panel title="Booking snapshot" description="Current workload across the platform">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted/45 p-4">
              <p className="text-xs text-muted-foreground">Total bookings</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {bookings.length}
              </p>
            </div>
            <div className="rounded-xl bg-muted/45 p-4">
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {bookings.filter((booking) => booking.status === "completed").length}
              </p>
            </div>
            <div className="rounded-xl bg-muted/45 p-4">
              <p className="text-xs text-muted-foreground">In progress</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {bookings.filter((booking) => booking.status === "in-progress").length}
              </p>
            </div>
            <div className="rounded-xl bg-muted/45 p-4">
              <p className="text-xs text-muted-foreground">Awaiting review</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {pendingRequests.length}
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Members joined as of {formatDate(recentUsers[0]?.createdAt)}
          </p>
        </Panel>
      </div>
    </div>
  )
}
