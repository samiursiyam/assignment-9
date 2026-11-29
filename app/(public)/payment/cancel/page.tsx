import Link from "next/link"
import { RotateCcw, XCircle } from "lucide-react"

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/50">
          <XCircle className="size-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Payment cancelled</h1>
        <p className="mt-2 text-muted-foreground">
          No money was charged and your booking is still waiting for payment.
          You can try again from My Bookings whenever you are ready.
        </p>
        <Link
          href="/dashboard/customer/bookings"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <RotateCcw className="size-4" /> Try Again
        </Link>
      </div>
    </div>
  )
}
