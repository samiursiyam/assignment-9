"use client"

import { useCallback, useMemo, useState } from "react"
import { LoaderCircle, Pencil, PlusCircle, Trash } from "lucide-react"
import { toast } from "sonner"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { FilterSelect } from "@/components/dashboard/filter-select"
import { TableSkeleton } from "@/components/dashboard/loading"
import { LinkButton } from "@/components/dashboard/link-button"
import { Thumbnail } from "@/components/dashboard/media"
import { Modal } from "@/components/dashboard/modal"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { ServiceCard } from "@/components/dashboard/service-card"
import { ServiceForm } from "@/components/dashboard/service-form"
import { ApprovalBadge } from "@/components/dashboard/status-badge"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { errorMessage, formatMoney } from "@/components/dashboard/format"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import type { ApprovalStatus, Service } from "@/types"
import { cn } from "@/lib/utils"

type ServiceFilter = "all" | ApprovalStatus

const FILTERS: { value: ServiceFilter; label: string }[] = [
  { value: "all", label: "All services" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
]

function AvailabilityToggle({
  checked,
  busy,
  onToggle,
}: {
  checked: boolean
  busy: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={checked ? "Pause service" : "Make service available"}
      disabled={busy}
      onClick={onToggle}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-60",
        checked ? "bg-emerald-500" : "bg-muted-foreground/35",
      )}
    >
      {busy ? (
        <LoaderCircle className="mx-auto size-3.5 animate-spin text-white" aria-hidden="true" />
      ) : (
        <span
          className={cn(
            "size-5 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-[1.375rem]" : "translate-x-0.5",
          )}
        />
      )}
    </button>
  )
}

export default function MyServicesPage() {
  const { ensureToken } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.services.mine()
  }, [ensureToken])
  const { data: services, loading, error, reload } = useAsyncData(load)

  const [filter, setFilter] = useState<ServiceFilter>("all")
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Service | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)

  const visible = useMemo(
    () =>
      (services ?? []).filter(
        (service) => filter === "all" || service.approvalStatus === filter,
      ),
    [services, filter],
  )

  const toggleAvailability = async (service: Service) => {
    setTogglingId(service.id)
    try {
      const updated = await api.services.toggleAvailability(service.id)
      toast.success(
        updated.isAvailable ? "Service is now available." : "Service paused.",
      )
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
    } finally {
      setTogglingId(null)
    }
  }

  const updateService = async (payload: Partial<Service>) => {
    if (!editing) return
    await api.services.update(editing.id, payload)
    toast.success("Service updated — waiting for admin approval again.")
    setEditing(null)
    reload()
  }

  const removeService = async () => {
    if (!deleteTarget) return
    try {
      await api.services.remove(deleteTarget.id)
      toast.success("Service deleted.")
      setDeleteTarget(null)
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
      throw reason
    }
  }

  if (loading) return <TableSkeleton />
  if (error || !services) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const actionsFor = (service: Service) => (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => setEditing(service)}
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Edit
      </Button>
      <Button
        type="button"
        size="sm"
        variant="destructive"
        onClick={() => setDeleteTarget(service)}
      >
        <Trash className="size-3.5" aria-hidden="true" />
        Delete
      </Button>
    </>
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Technician workspace"
        title="My services"
        description="Edit listings, pause availability and track admin approval in one place."
        actions={
          <LinkButton href="/dashboard/technician/add-service">
            <PlusCircle className="size-4" aria-hidden="true" />
            Add service
          </LinkButton>
        }
      />

      <Panel
        title="Your listings"
        description={`${visible.length} of ${services.length} services`}
        action={
          <FilterSelect
            label="Filter services by approval"
            value={filter}
            onChange={setFilter}
            options={FILTERS}
            className="w-44"
          />
        }
        bodyClassName="p-0"
      >
        <DataTable
          caption="Your services"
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
                    <p className="text-xs text-muted-foreground">{service.serviceArea}</p>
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
                <span className="font-medium tabular-nums">
                  {formatMoney(service.basePrice)}
                </span>
              ),
            },
            {
              key: "approval",
              header: "Approval",
              cell: (service) => <ApprovalBadge status={service.approvalStatus} />,
            },
            {
              key: "availability",
              header: "Available",
              cell: (service) => (
                <AvailabilityToggle
                  checked={service.isAvailable}
                  busy={togglingId === service.id}
                  onToggle={() => void toggleAvailability(service)}
                />
              ),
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
                title="No services in this status"
                description="Choose another filter to see your other listings."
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
                title="No services yet"
                description="Create your first listing to start receiving requests."
                action={
                  <LinkButton href="/dashboard/technician/add-service" size="sm">
                    Add a service
                  </LinkButton>
                }
              />
            )
          }
          mobileCard={(service) => (
            <ServiceCard
              service={service}
              actions={
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AvailabilityToggle
                      checked={service.isAvailable}
                      busy={togglingId === service.id}
                      onToggle={() => void toggleAvailability(service)}
                    />
                    <span className="text-xs text-muted-foreground">
                      {service.isAvailable ? "Available" : "Paused"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">{actionsFor(service)}</div>
                </div>
              }
            />
          )}
        />
      </Panel>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit service"
        description="Changes are reviewed again before the listing stays public."
        size="lg"
        hideFooter
      >
        {editing ? (
          <ServiceForm
            key={editing.id}
            initial={editing}
            onSubmit={updateService}
            submitLabel="Save changes"
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this service?"
        description="This removes the listing permanently. Existing bookings are unaffected."
        confirmLabel="Delete service"
        tone="destructive"
        onConfirm={removeService}
      >
        {deleteTarget ? (
          <div className="rounded-xl bg-muted/50 p-4 text-sm font-medium">
            {deleteTarget.title}
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
