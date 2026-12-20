"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { useAuth } from "@/lib/auth-provider"
import type { Role } from "@/types"

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const dashboardPath: Record<Role, string> = {
  customer: "/dashboard/customer",
  technician: "/dashboard/technician",
  admin: "/dashboard/admin",
}

const DEMO_ACCOUNTS: Array<{ label: string; email: string; password: string; role: Role }> = [
  { label: "Admin", email: "admin@gmail.com", password: "123456", role: "admin" },
  // The seeded technician account uses the legacy fixmate.com domain. Keep this
  // in sync with the shared auth database so the demo button can sign in.
  { label: "Technician", email: "rahim@fixmate.com", password: "123456", role: "technician" },
  { label: "Customer", email: "customer@gmail.com", password: "123456", role: "customer" },
]

export function SignInForm() {
  const searchParams = useSearchParams()
  const { user, isPending, refreshSession } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState<string | null>(null)
  const redirecting = useRef(false)

  const rawCallback = searchParams.get("callbackUrl")
  const callbackUrl =
    rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : null

  useEffect(() => {
    if (isPending) return

    if (!user) {
      redirecting.current = false
      return
    }

    if (redirecting.current) return
    redirecting.current = true
    // Use a full document navigation after auth so the dashboard starts with
    // the new session cookie and token instead of stale client router state.
    window.location.replace(
      callbackUrl ?? dashboardPath[user.role ?? "customer"],
    )
  }, [isPending, user, callbackUrl])

  function validate() {
    const next: Record<string, string> = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Enter a valid email address"
    }
    if (!password) next.password = "Password is required"
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function performSignIn(nextEmail: string, nextPassword: string) {
    const { data, error } = await authClient.signIn.email({
      email: nextEmail,
      password: nextPassword,
    })

    if (error) {
      toast.error(error.message ?? "Invalid email or password")
      return
    }

    toast.success("Welcome back!", {
      description: data?.user?.name ? `Signed in as ${data.user.name}` : undefined,
    })

    // The session effect above performs the single dashboard navigation.
    await refreshSession(data?.user as unknown as Parameters<typeof refreshSession>[0])
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      await performSignIn(email, password)
    } catch {
      toast.error("Could not sign in. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function handleDemoLogin(account: (typeof DEMO_ACCOUNTS)[number]) {
    setErrors({})
    setEmail(account.email)
    setPassword(account.password)
    setDemoLoading(account.email)
    try {
      await performSignIn(account.email, account.password)
    } catch {
      toast.error("Could not sign in. Please try again.")
    } finally {
      setDemoLoading(null)
    }
  }

  if (!isPending && user) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <p className="text-muted-foreground">Redirecting to your dashboard...</p>
      </div>
    )
  }

  const busy = loading || demoLoading !== null

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-sm">
      <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Sign in to manage your repairs and services.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={`${fieldClass} mt-1.5`}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className={`${fieldClass} mt-1.5`}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">{errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
        <p className="text-sm font-semibold">Demo credentials</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Click Use to sign in instantly as that role.
        </p>
        <div className="mt-3 space-y-2">
          {DEMO_ACCOUNTS.map((account) => {
            const active = demoLoading === account.email
            return (
              <div
                key={account.email}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{account.label}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {account.email} / {account.password}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDemoLogin(account)}
                  className="shrink-0 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 disabled:opacity-60 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300 dark:hover:bg-teal-950"
                >
                  {active ? "Signing in..." : "Use"}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        New to FixNest?{" "}
        <Link href="/sign-up" className="font-semibold text-teal-700 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
