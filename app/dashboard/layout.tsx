"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/shell"
import { GateSkeleton } from "@/components/dashboard/loading"
import { useAuth } from "@/lib/auth-provider"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, role, isPending, signingOut } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  const segment = pathname.split("/")[2]
  const wrongRole = role ? segment !== "profile" && segment !== role : false

  useEffect(() => {
    if (isPending || signingOut) return

    if (!user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`)
      return
    }

    if (!segment || (role && segment !== "profile" && segment !== role)) {
      router.replace(`/dashboard/${role ?? "customer"}`)
    }
  }, [isPending, signingOut, user, role, segment, pathname, router])

  if (signingOut) {
    return <GateSkeleton message="Signing you out…" />
  }

  if (isPending || !user || !role || !segment || wrongRole) {
    return (
      <GateSkeleton
        message={
          isPending ? "Checking your session…" : "Taking you to the right place…"
        }
      />
    )
  }

  return <DashboardShell role={role}>{children}</DashboardShell>
}
