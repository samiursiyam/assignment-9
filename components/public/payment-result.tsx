"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, Loader2, XCircle } from "lucide-react"
import { useEffect, useState } from "react"

import { api, ApiError } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"

type Result = {
  amount: number
  transactionId: string
  bookingId: string
}

export function PaymentResult() {
  const { ensureToken, user, isPending } = useAuth()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const [state, setState] = useState<"loading" | "success" | "error">(
    sessionId ? "loading" : "error",
  )
  const [result, setResult] = useState<Result | null>(null)
  const [message, setMessage] = useState(
    sessionId ? "" : "Missing payment session. Please check your bookings.",
  )
  // Derived from the live session instead of being copied into state in an
  // effect, so a returning visitor sees the sign-in prompt immediately.
  const needsSignIn = Boolean(sessionId) && !isPending && !user

  useEffect(() => {
    if (!sessionId || isPending || !user) return

    let cancelled = false
    async function verify() {
      try {
        await ensureToken()
        const data = await api.payments.verify(sessionId!)
        if (!cancelled) {
          setResult(data)
          setState("success")
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof ApiError
              ? error.message
              : "We could not verify this payment. Please check your bookings.",
          )
          setState("error")
        }
      }
    }
    void verify()
    return () => {
      cancelled = true
    }
  }, [sessionId, isPending, user, ensureToken])

  if (!needsSignIn && state === "loading") {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
        <Loader2 className="mx-auto size-8 animate-spin text-teal-600" />
        <p className="mt-4 font-medium">Verifying your payment...</p>
        <p className="mt-1 text-sm text-muted-foreground">This will only take a moment.</p>
      </div>
    )
  }

  if (needsSignIn || state === "error") {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
        <XCircle className="mx-auto size-10 text-red-500" />
        <h1 className="mt-4 text-xl font-bold">Payment could not be verified</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {needsSignIn ? "Please sign in to view this payment receipt." : message}
        </p>
        {needsSignIn && (
          <Link
            href={`/sign-in?callbackUrl=${encodeURIComponent(`/payment/success?session_id=${sessionId ?? ""}`)}`}
            className="mt-4 inline-block text-sm font-semibold text-teal-700 hover:underline"
          >
            Sign in to continue
          </Link>
        )}
        <Link
          href="/dashboard/customer/bookings"
          className="mt-6 inline-block rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Back to My Bookings
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50">
        <CheckCircle2 className="size-8" />
      </span>
      <h1 className="mt-5 text-2xl font-bold">Payment successful!</h1>
      <p className="mt-2 text-muted-foreground">
        Your repair is paid. Thank you for using FixNest.
      </p>
      <dl className="mx-auto mt-7 max-w-sm space-y-3 text-left text-sm">
        <div className="flex justify-between gap-4 rounded-lg bg-muted/60 px-4 py-3">
          <dt className="text-muted-foreground">Amount paid</dt>
          <dd className="font-semibold">${Number(result?.amount ?? 0).toFixed(2)}</dd>
        </div>
        <div className="flex justify-between gap-4 rounded-lg bg-muted/60 px-4 py-3">
          <dt className="text-muted-foreground">Transaction ID</dt>
          <dd className="max-w-[60%] truncate font-mono text-xs">
            {result?.transactionId}
          </dd>
        </div>
      </dl>
      <Link
        href="/dashboard/customer/bookings"
        className="mt-7 inline-block rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
      >
        Back to My Bookings
      </Link>
    </div>
  )
}
