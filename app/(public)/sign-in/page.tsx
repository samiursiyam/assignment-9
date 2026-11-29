import { Suspense } from "react"

import { SignInForm } from "@/components/auth/sign-in-form"

export default function SignInPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-gradient-to-br from-teal-50/60 via-background to-amber-50/40 px-4 py-14 dark:from-teal-950/20 dark:via-background dark:to-amber-950/10">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-muted" />}>
        <SignInForm />
      </Suspense>
    </div>
  )
}
