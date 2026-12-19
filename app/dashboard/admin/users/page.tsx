"use client"

import { useCallback, useMemo, useState } from "react"
import { Users } from "lucide-react"
import { toast } from "sonner"

import { DataTable } from "@/components/dashboard/data-table"
import { EmptyState, ErrorState } from "@/components/dashboard/empty-state"
import { FilterSelect } from "@/components/dashboard/filter-select"
import { TableSkeleton } from "@/components/dashboard/loading"
import { Avatar } from "@/components/dashboard/media"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { errorMessage, formatDate } from "@/components/dashboard/format"
import { useAsyncData } from "@/components/dashboard/use-async-data"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import { api } from "@/lib/api"
import type { Role, User } from "@/types"

type RoleFilter = "all" | Role

const FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All roles" },
  { value: "customer", label: "Customers" },
  { value: "technician", label: "Technicians" },
  { value: "admin", label: "Admins" },
]

const ROLE_OPTIONS: Role[] = ["customer", "technician", "admin"]

export default function AdminUsersPage() {
  const { ensureToken, user: currentUser } = useAuth()
  const load = useCallback(async () => {
    await ensureToken()
    return api.admin.users()
  }, [ensureToken])
  const { data: users, loading, error, reload } = useAsyncData(load)

  const [filter, setFilter] = useState<RoleFilter>("all")
  const [busyId, setBusyId] = useState<string | null>(null)

  const visible = useMemo(
    () =>
      (users ?? []).filter((user) => filter === "all" || user.role === filter),
    [users, filter],
  )

  const changeRole = async (user: User, role: Role) => {
    if (user.role === role) return
    setBusyId(user.id)
    try {
      await api.admin.updateRole(user.id, role)
      toast.success(`${user.name} is now a ${role}.`)
      reload()
    } catch (reason) {
      toast.error(errorMessage(reason))
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <TableSkeleton />
  if (error || !users) return <ErrorState message={error ?? undefined} onRetry={reload} />

  const roleSelect = (user: User) => {
    const isSelf = user.id === currentUser?.id
    return (
      <select
        aria-label={`Role for ${user.name}`}
        value={user.role}
        disabled={isSelf || busyId === user.id}
        onChange={(event) => void changeRole(user, event.target.value as Role)}
        className="h-8 rounded-lg border border-input bg-background px-2 text-xs font-medium capitalize outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:bg-muted/50 disabled:text-muted-foreground"
      >
        {ROLE_OPTIONS.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </select>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin workspace"
        title="Users"
        description="Manage access levels for everyone on FixNest. Your own role is locked."
      />

      <Panel
        title="All members"
        description={`${visible.length} of ${users.length} users`}
        action={
          <FilterSelect
            label="Filter users by role"
            value={filter}
            onChange={setFilter}
            options={FILTERS}
            className="w-40"
          />
        }
        bodyClassName="p-0"
      >
        <DataTable
          caption="Platform users"
          rows={visible}
          rowKey={(user) => user.id}
          columns={[
            {
              key: "user",
              header: "User",
              cell: (user) => (
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar src={user.image} name={user.name} className="size-9" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {user.name}
                      {user.id === currentUser?.id ? (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          (you)
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              ),
            },
            {
              key: "role",
              header: "Role",
              cell: (user) => roleSelect(user),
            },
            {
              key: "joined",
              header: "Joined",
              cell: (user) => formatDate(user.createdAt),
            },
          ]}
          empty={
            users.length ? (
              <EmptyState
                icon={Users}
                title="No users with this role"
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
              <EmptyState icon={Users} title="No users yet" />
            )
          }
          mobileCard={(user) => (
            <div className="rounded-2xl border border-border/70 bg-card p-4">
              <div className="flex items-center gap-3">
                <Avatar src={user.image} name={user.name} className="size-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
                <span className="text-xs text-muted-foreground">
                  Joined {formatDate(user.createdAt)}
                </span>
                {roleSelect(user)}
              </div>
            </div>
          )}
        />
      </Panel>
    </div>
  )
}
