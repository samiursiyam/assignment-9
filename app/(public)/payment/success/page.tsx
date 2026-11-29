import { Suspense } from "react"

import { PaymentResult } from "@/components/public/payment-result"

export default function PaymentSuccessPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-muted" />
        }
      >
        <PaymentResult />
      </Suspense>
    </div>
  )
}
