"use client"

import { RotateCcw, TriangleAlert } from "lucide-react"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/40">
        <TriangleAlert className="size-8" />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        {error.message || "We could not load this page. Please try again."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700"
      >
        <RotateCcw className="size-4" /> Try Again
      </button>
    </div>
  )
}
