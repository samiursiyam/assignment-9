"use client"

import { useCallback, useMemo, useState } from "react"
import { Check, ShieldCheck, X } from "lucide-react"
import { toast } from "sonner"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { FilterSelect } from "@/components/dashboard/filter-select"
import { TableSkeleton } from "@/components/dashboard/loading"
import { Thumbnail } from "@/components/dashboard/media"
import { Modal } from "@/components/dashboard/modal"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { ServiceCard } from "@/components/dashboard/service-card"
import { ApprovalBadge } from "@/components/dashboard/status-badge"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { errorMessage, formatMoney } from "@/components/dashboard/format"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import type { ApprovalStatus, Service } from "@/types"

type ApprovalFilter = "all" | ApprovalStatus

const FILTERS: { value: ApprovalFilter; label: string }[] = [
  { value: "all", label: "All services" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

const STATUS_RANK: Record<ApprovalStatus, number> = {
  pending: 0,
  rejected: 1,
  approved: 2,
}

export default function AdminServicesPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.admin.services()
  }, [ensureToken])
  const { data: services, loading, error, reload } = useAsyncData(load)

  const [filter, setFilter] = useState<ApprovalFilter>("all")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectTarget, setRejectTarget] = useState<Service | null>(null)

  const visible = useMemo(
    () =>
      (services ?? [])
        .filter(
          (service) => filter === "all" || service.approvalStatus === filter,
        )
        .sort(
          (a, b) =>
            STATUS_RANK[a.approvalStatus] - STATUS_RANK[b.approvalStatus],
        ),
    [services, filter],
  )

  const setApproval = async (service: Service, status: ApprovalStatus) => {
    setBusyId(service.id)
    try {
      await api.admin.setApproval(service.id, status)
      toast.success(
        status === "approved"
          ? "Service approved and now visible."
          : "Service rejected.",
      )
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
    } finally {
      setBusyId(null)
    }
  }

  const rejectService = async () => {
    if (!rejectTarget) return
    try {
      await setApproval(rejectTarget, "rejected")
      setRejectTarget(null)
    } catch {
      // setApproval already reports errors.
    }
  }

  if (loading) return <TableSkeleton />
  if (error || !services) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const actionsFor = (service: Service) => (
    <>
      <Button
        type="button"
        size="sm"
        disabled={busyId === service.id || service.approvalStatus === "approved"}
        onClick={() => void setApproval(service, "approved")}
      >
        <Check className="size-3.5" aria-hidden="true" />
        {service.approvalStatus === "approved" ? "Approved" : "Approve"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="destructive"
        disabled={busyId === service.id || service.approvalStatus === "rejected"}
        onClick={() => setRejectTarget(service)}
      >
        <X className="size-3.5" aria-hidden="true" />
        {service.approvalStatus === "rejected" ? "Rejected" : "Reject"}
      </Button>
    </>
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin workspace"
        title="Service approvals"
        description="Review technician listings before they appear in public search."
      />

      <Panel
        title="Listings"
        description={`${visible.length} of ${services.length} services`}
        action={
          <FilterSelect
            label="Filter services by approval"
            value={filter}
            onChange={setFilter}
            options={FILTERS}
            className="w-40"
          />
        }
        bodyClassName="p-0"
      >
        <DataTable
          caption="All platform services"
          rows={visible}
          rowKey={(service) => service.id}
          columns={[
            {
              key: "service",
              header: "Service",
              cell: (service) => (
                <div className="flex min-w-0 items-center gap-3">
                  <Thumbnail
                    src={service.image}
                    alt={service.title}
                    className="size-9 rounded-lg"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{service.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {service.technicianName}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: "category",
              header: "Category",
              cell: (service) => service.category,
            },
            {
              key: "price",
              header: "Price",
              cell: (service) => (
                <span className="tabular-nums">{formatMoney(service.basePrice)}</span>
              ),
            },
            {
              key: "approval",
              header: "Status",
              cell: (service) => <ApprovalBadge status={service.approvalStatus} />,
            },
            {
              key: "actions",
              header: "Actions",
              cell: (service) => (
                <div className="flex items-center gap-2">{actionsFor(service)}</div>
              ),
            },
          ]}
          empty={
            services.length ? (
              <EmptyState
                icon={ShieldCheck}
                title={`No ${filter} services`}
                description="Choose a different approval status."
                action={
                  filter === "all" ? undefined : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setFilter("all")}
                    >
                      Show all services
                    </Button>
                  )
                }
              />
            ) : (
              <EmptyState icon={ShieldCheck} title="No services yet" />
            )
          }
          mobileCard={(service) => (
            <ServiceCard service={service} actions={actionsFor(service)} />
          )}
        />
      </Panel>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject this service?"
        description="The technician can edit and resubmit it for review."
        confirmLabel="Reject service"
        tone="destructive"
        busy={busyId === rejectTarget?.id}
        onConfirm={rejectService}
      >
        {rejectTarget ? (
          <div className="rounded-xl bg-muted/50 p-4 text-sm font-medium">
            {rejectTarget.title}
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
