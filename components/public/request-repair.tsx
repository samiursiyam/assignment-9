"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, CheckCircle2, Wrench } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { api, ApiError } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import type { Service } from "@/types"

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function RequestRepair({ service }: { service: Service }) {
  const router = useRouter()
  const { user, role, isPending, ensureToken } = useAuth()
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    customerPhone: "",
    address: "",
    preferredDate: "",
    problemDescription: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (isPending) {
    return <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={() =>
          router.push(
            `/sign-in?callbackUrl=${encodeURIComponent(`/services/${service.id}`)}`,
          )
        }
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-teal-700"
      >
        <Wrench className="size-4" /> Request Repair
      </button>
    )
  }

  if (role !== "customer") {
    return (
      <div>
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-xl bg-muted px-5 py-3 font-semibold text-muted-foreground"
        >
          Request Repair
        </button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Only customers can request a repair.
        </p>
      </div>
    )
  }

  function validate() {
    const next: Record<string, string> = {}
    if (!form.customerPhone.trim()) next.customerPhone = "Phone number is required"
    if (!form.address.trim()) next.address = "Address is required"
    if (!form.preferredDate || form.preferredDate < today()) {
      next.preferredDate = "Choose today or a future date"
    }
    if (form.problemDescription.trim().length < 20) {
      next.problemDescription = "Please describe the problem in at least 20 characters"
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      await ensureToken()
      await api.bookings.create({
        serviceId: service.id,
        customerName: user!.name,
        customerEmail: user!.email,
        customerPhone: form.customerPhone,
        address: form.address,
        preferredDate: form.preferredDate,
        problemDescription: form.problemDescription,
      })
      toast.success("Repair request sent!", {
        description: "The technician will review it shortly.",
        action: {
          label: "My Bookings",
          onClick: () => router.push("/dashboard/customer/bookings"),
        },
      })
      setOpen(false)
      setForm({
        customerPhone: "",
        address: "",
        preferredDate: "",
        problemDescription: "",
      })
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not send the request",
      )
    } finally {
      setSubmitting(false)
    }
  }

  const fieldClass =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-teal-700"
      >
        <Wrench className="size-4" /> Request Repair
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Repair request form"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">Request a Repair</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {service.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-muted-foreground hover:bg-muted"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Name</label>
                  <input readOnly value={user.name} className={`${fieldClass} mt-1.5 bg-muted`} />
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <input readOnly value={user.email} className={`${fieldClass} mt-1.5 bg-muted`} />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="text-sm font-medium">
                  Phone
                </label>
                <input
                  id="phone"
                  value={form.customerPhone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, customerPhone: e.target.value }))
                  }
                  placeholder="01XXXXXXXXX"
                  className={`${fieldClass} mt-1.5`}
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-xs text-red-600">{errors.customerPhone}</p>
                )}
              </div>

              <div>
                <label htmlFor="address" className="text-sm font-medium">
                  Address / pickup address
                </label>
                <input
                  id="address"
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="House, road, area, city"
                  className={`${fieldClass} mt-1.5`}
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                )}
              </div>

              <div>
                <label htmlFor="date" className="text-sm font-medium">
                  Preferred date
                </label>
                <div className="relative mt-1.5">
                  <CalendarDays className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                  <input
                    id="date"
                    type="date"
                    min={today()}
                    value={form.preferredDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, preferredDate: e.target.value }))
                    }
                    className={`${fieldClass} pl-9`}
                  />
                </div>
                {errors.preferredDate && (
                  <p className="mt-1 text-xs text-red-600">{errors.preferredDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="problem" className="text-sm font-medium">
                  Problem description
                </label>
                <textarea
                  id="problem"
                  rows={4}
                  value={form.problemDescription}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, problemDescription: e.target.value }))
                  }
                  placeholder="Tell us what is wrong with the device..."
                  className="mt-1.5 w-full rounded-lg border border-input bg-background p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Minimum 20 characters ({form.problemDescription.trim().length}/20)
                </p>
                {errors.problemDescription && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.problemDescription}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                <CheckCircle2 className="size-4" />
                {submitting ? "Sending..." : "Send Request"}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              After sending, you can track the job in{" "}
              <Link href="/dashboard/customer/bookings" className="text-teal-700 underline">
                My Bookings
              </Link>
              .
            </p>
          </div>
        </div>
      )}
    </>
  )
}
