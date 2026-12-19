"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, Wrench } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { useAuth } from "@/lib/auth-provider"
import { cn } from "cn"

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function SignUpForm() {
  const router = useRouter()
  const { refreshSession } = useAuth()
  const [role, setRole] = useState<"customer" | "technician" | "admin">("customer")
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  function validate() {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = "Full name is required"
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = "Enter a valid email address"
    }
    if (form.password.length < 6) next.password = "At least 6 characters"
    else if (!/[A-Z]/.test(form.password))
      next.password = "At least one uppercase letter"
    else if (!/[a-z]/.test(form.password))
      next.password = "At least one lowercase letter"
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const { data, error } = await authClient.signUp.email({
        email: form.email,
        password: form.password,
        name: form.name,
        role, // custom additional field
        callbackURL: "/dashboard",
      })

      if (error) {
        toast.error(error.message ?? "Could not create the account")
        return
      }

      toast.success("Account created!", {
        description: "Welcome to FixNest.",
      })

      const refreshedUser = await refreshSession(
        data?.user as unknown as Parameters<typeof refreshSession>[0],
      )
      router.replace(`/dashboard/${refreshedUser?.role ?? role}`)
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-sm">
      <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Join FixNest as a customer, a technician, or an administrator.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <fieldset>
          <legend className="text-sm font-medium">I want to</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            {(
              [
                { value: "customer", label: "Find repairs" },
                { value: "technician", label: "Offer services" },
                { value: "admin", label: "Manage platform" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRole(option.value)}
                className={cn(
                  "relative rounded-xl border p-4 text-left transition-colors",
                  role === option.value
                    ? "border-teal-600 bg-teal-50 dark:bg-teal-950/30"
                    : "border-border hover:border-teal-300",
                )}
              >
                <Wrench
                  className={cn(
                    "size-5",
                    role === option.value ? "text-teal-700" : "text-muted-foreground",
                  )}
                />
                <span className="mt-2 block text-sm font-semibold capitalize">
                  {option.value}
                </span>
                <span className="text-xs text-muted-foreground">
                  {option.label}
                </span>
                {role === option.value && (
                  <Check className="absolute top-3 right-3 size-4 text-teal-600" />
                )}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="name" className="text-sm font-medium">
            Full name
          </label>
          <input
            id="name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Your full name"
            className={`${fieldClass} mt-1.5`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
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
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            placeholder="At least 6 characters"
            className={`${fieldClass} mt-1.5`}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Minimum 6 characters with one uppercase and one lowercase letter.
          </p>
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">{errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-teal-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
