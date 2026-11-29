"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  CalendarDays,
  CreditCard,
  House,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { LinkButton } from "@/components/dashboard/link-button"
import { Avatar } from "@/components/dashboard/media"
import { RoleBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-provider"
import type { Role } from "@/types"
import { cn } from "@/lib/utils"

type NavItem = { href: string; label: string; icon: LucideIcon }

const NAV: Record<Role, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarDays },
    { href: "/dashboard/customer/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/profile", label: "Update Profile", icon: UserRound },
  ],
  technician: [
    { href: "/dashboard/technician", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/technician/add-service", label: "Add Service", icon: PlusCircle },
    { href: "/dashboard/technician/my-services", label: "My Services", icon: Wrench },
    { href: "/dashboard/technician/requests", label: "Requests", icon: Inbox },
    { href: "/dashboard/profile", label: "Update Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/services", label: "Services", icon: ShieldCheck },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: CalendarDays },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
    { href: "/dashboard/profile", label: "Update Profile", icon: UserRound },
  ],
}

function SidebarNav({
  role,
  collapsed,
  onNavigate,
}: {
  role: Role
  collapsed: boolean
  onNavigate: () => void
}) {
  const pathname = usePathname()
  const items = NAV[role]

  return (
    <nav
      aria-label="Dashboard navigation"
      className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4"
    >
      <p
        className={cn(
          "mb-2 px-3 text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase",
          collapsed && "lg:sr-only",
        )}
      >
        Workspace
      </p>
      {items.map((item, index) => {
        const isProfile = item.href === "/dashboard/profile"
        const active =
          pathname === item.href ||
          (!isProfile &&
            item.href !== `/dashboard/${role}` &&
            pathname.startsWith(`${item.href}/`))

        return (
          <div key={item.href}>
            {isProfile && index > 0 ? (
              <div className="mt-5 mb-2 border-t border-sidebar-border pt-4">
                <p
                  className={cn(
                    "px-3 text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase",
                    collapsed && "lg:sr-only",
                  )}
                >
                  Account
                </p>
              </div>
            ) : null}
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-xs"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                collapsed && "lg:justify-center lg:px-2",
              )}
            >
              <item.icon className="size-4.5 shrink-0" aria-hidden="true" />
              <span className={cn("truncate", collapsed && "lg:hidden")}>
                {item.label}
              </span>
              {active ? (
                <span
                  className={cn(
                    "ml-auto size-1.5 rounded-full bg-primary",
                    collapsed && "lg:hidden",
                  )}
                  aria-hidden="true"
                />
              ) : null}
            </Link>
          </div>
        )
      })}
    </nav>
  )
}

function SidebarFooter({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean
  onToggleCollapse: () => void
}) {
  const { logout } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await logout()
    } catch {
      toast.error("Could not sign out. Please try again.")
      setSigningOut(false)
    }
  }

  return (
    <div className="shrink-0 space-y-2 border-t border-sidebar-border p-3">
      <Button
        type="button"
        variant="ghost"
        onClick={onToggleCollapse}
        className={cn(
          "hidden w-full justify-start text-sidebar-foreground/70 lg:flex",
          collapsed && "lg:justify-center lg:px-2",
        )}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <PanelLeftOpen className="size-4.5" aria-hidden="true" />
        ) : (
          <PanelLeftClose className="size-4.5" aria-hidden="true" />
        )}
        <span className={cn(collapsed && "lg:hidden")}>Collapse</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={signingOut}
        onClick={() => void handleSignOut()}
        className={cn(
          "w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive",
          collapsed && "lg:justify-center lg:px-2",
        )}
        title={collapsed ? "Sign out" : undefined}
      >
        <LogOut className="size-4.5" aria-hidden="true" />
        <span className={cn(collapsed && "lg:hidden")}>
          {signingOut ? "Signing out…" : "Sign out"}
        </span>
      </Button>
    </div>
  )
}

function Topbar({ role, onOpenMenu }: { role: Role; onOpenMenu: () => void }) {
  const pathname = usePathname()
  const { user } = useAuth()
  const active = NAV[role].find(
    (item) =>
      pathname === item.href ||
      (item.href !== `/dashboard/${role}` && pathname.startsWith(`${item.href}/`)),
  )

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation"
          onClick={onOpenMenu}
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
        <div className="min-w-0">
          <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            FixMate workspace
          </p>
          <p className="truncate text-sm font-semibold">{active?.label ?? "Dashboard"}</p>
        </div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <LinkButton
            href="/"
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            aria-label="Back to home"
          >
            <House className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Home</span>
          </LinkButton>
          <span className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
          <Avatar src={user?.image} name={user?.name} className="size-8" />
          <div className="hidden min-w-0 md:block">
            <p className="max-w-32 truncate text-xs font-semibold">
              {user?.name ?? "Account"}
            </p>
            <RoleBadge
              role={role}
              className="mt-1 px-1.5 py-0.5 text-[0.6rem]"
            />
          </div>
        </div>
      </div>
    </header>
  )
}

export function DashboardShell({
  children,
  role,
}: {
  children: React.ReactNode
  role: Role
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        aria-label="Sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sidebar-border bg-sidebar transition-[width,transform] duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-64 lg:translate-x-0",
          collapsed && "lg:w-[4.5rem]",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Wrench className="size-4.5" aria-hidden="true" />
            </span>
            <div className={cn("min-w-0", collapsed && "lg:hidden")}>
              <p className="truncate text-sm font-semibold tracking-tight">FixMate</p>
              <p className="text-[0.65rem] text-muted-foreground">Service dashboard</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <SidebarNav
          role={role}
          collapsed={collapsed}
          onNavigate={() => setMobileOpen(false)}
        />
        <SidebarFooter
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar role={role} onOpenMenu={() => setMobileOpen(true)} />
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
